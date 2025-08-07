import { useState, useEffect, useRef } from 'react'
import { BrowserMultiFormatReader, Result } from '@zxing/library'
import { Camera, Clock, LogIn, LogOut, Settings, Printer, Moon, Type, X } from 'lucide-react'
import './App.css'

interface RegistroEntry {
  id: number
  timestamp: string
  qrData: string
  tipoUnidad: string
  numeroUnidad: string
  conductor: string
  tipoMovimiento: 'entrada' | 'salida'
}

interface ConfigSettings {
  darkMode: boolean
  fontSize: 'pequeño' | 'mediano' | 'grande'
  showQRSection: boolean
}

function App() {
  const [scanning, setScanning] = useState(false)
  const [qrResult, setQrResult] = useState<string>('')
  const [registros, setRegistros] = useState<RegistroEntry[]>([])
  const [cameraError, setCameraError] = useState<string>('')
  const [cameraSupported, setCameraSupported] = useState(true)
  const [currentEntry, setCurrentEntry] = useState({
    tipoUnidad: '',
    numeroUnidad: '',
    conductor: ''
  })
  
  // Estados para configuración
  const [showConfigMenu, setShowConfigMenu] = useState(false)
  const [config, setConfig] = useState<ConfigSettings>({
    darkMode: false,
    fontSize: 'mediano',
    showQRSection: true
  })
  
  const videoRef = useRef<HTMLVideoElement>(null)
  const codeReader = useRef<BrowserMultiFormatReader>()

  useEffect(() => {
    codeReader.current = new BrowserMultiFormatReader()
    
    // Verificar si la cámara está disponible
    checkCameraSupport()
    
    // Cargar registros guardados
    const savedRegistros = localStorage.getItem('registrosAcceso')
    if (savedRegistros) {
      setRegistros(JSON.parse(savedRegistros))
    }

    // Cargar configuración guardada
    const savedConfig = localStorage.getItem('appConfig')
    if (savedConfig) {
      setConfig(JSON.parse(savedConfig))
    }

    return () => {
      if (codeReader.current) {
        codeReader.current.reset()
      }
    }
  }, [])

  const checkCameraSupport = async () => {
    try {
      // Verificar si getUserMedia está disponible
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraSupported(false)
        setCameraError('Su navegador no soporta acceso a cámara')
        return
      }

      // Verificar si HTTPS está disponible (requerido para móviles)
      if (location.protocol !== 'https:' && location.hostname !== 'localhost') {
        setCameraError('Se requiere HTTPS para usar la cámara en dispositivos móviles')
      }
    } catch (error) {
      console.error('Error verificando soporte de cámara:', error)
      setCameraSupported(false)
    }
  }

  const startScanning = async () => {
    try {
      setScanning(true)
      setQrResult('')
      setCameraError('')
      
      if (!codeReader.current || !videoRef.current) return

      // Verificar permisos de cámara primero
      try {
        await navigator.mediaDevices.getUserMedia({ video: true })
      } catch (permissionError) {
        console.error('Error de permisos:', permissionError)
        let errorMessage = 'Error al acceder a la cámara. '
        
        if (permissionError instanceof Error) {
          switch (permissionError.name) {
            case 'NotAllowedError':
              errorMessage += 'Debe permitir el acceso a la cámara en su navegador.'
              break
            case 'NotFoundError':
              errorMessage += 'No se encontró ninguna cámara en el dispositivo.'
              break
            case 'NotSupportedError':
              errorMessage += 'Su navegador no soporta acceso a cámara.'
              break
            case 'SecurityError':
              errorMessage += 'Se requiere HTTPS para usar la cámara.'
              break
            default:
              errorMessage += 'Verifique los permisos y que su navegador soporte cámara.'
          }
        }
        
        setCameraError(errorMessage)
        setScanning(false)
        alert(errorMessage)
        return
      }

      // Obtener dispositivos de cámara
      const devices = await navigator.mediaDevices.enumerateDevices()
      const videoInputDevices = devices.filter(device => device.kind === 'videoinput')
      
      if (videoInputDevices.length === 0) {
        setCameraError('No se encontró ninguna cámara disponible')
        alert('No se encontró ninguna cámara disponible')
        setScanning(false)
        return
      }

      // Usar la cámara trasera en móviles si está disponible
      let selectedDeviceId = videoInputDevices[0].deviceId
      
      // Buscar cámara trasera para móviles
      const backCamera = videoInputDevices.find(device => 
        device.label.toLowerCase().includes('back') || 
        device.label.toLowerCase().includes('rear') ||
        device.label.toLowerCase().includes('environment')
      )
      
      if (backCamera) {
        selectedDeviceId = backCamera.deviceId
      }

      codeReader.current.decodeFromVideoDevice(
        selectedDeviceId,
        videoRef.current,
        (result: Result | null, error?: Error) => {
          if (result) {
            setQrResult(result.getText())
            setScanning(false)
            
            // Intentar parsear información del QR
            try {
              const qrData = JSON.parse(result.getText())
              setCurrentEntry({
                tipoUnidad: qrData.tipoUnidad || '',
                numeroUnidad: qrData.numeroUnidad || '',
                conductor: qrData.conductor || ''
              })
            } catch {
              // Si no es JSON, usar como texto plano
              setCurrentEntry(prev => ({ ...prev, numeroUnidad: result.getText() }))
            }
          }
          
          if (error && !(error instanceof Error && error.name === 'NotFoundException')) {
            console.error('Error escaneando:', error)
          }
        }
      )
    } catch (error) {
      console.error('Error al iniciar escaneo:', error)
      const errorMessage = 'Error inesperado al iniciar el escaneo. Verifique los permisos de cámara.'
      setCameraError(errorMessage)
      alert(errorMessage)
      setScanning(false)
    }
  }

  const stopScanning = () => {
    if (codeReader.current) {
      codeReader.current.reset()
    }
    setScanning(false)
  }

  const registrarMovimiento = (tipo: 'entrada' | 'salida') => {
    if (!currentEntry.numeroUnidad.trim()) {
      alert('Por favor, escanee un código QR o ingrese el número de unidad')
      return
    }

    const nuevoRegistro: RegistroEntry = {
      id: Date.now(),
      timestamp: new Date().toLocaleString('es-MX'),
      qrData: qrResult,
      tipoUnidad: currentEntry.tipoUnidad,
      numeroUnidad: currentEntry.numeroUnidad,
      conductor: currentEntry.conductor,
      tipoMovimiento: tipo
    }

    const nuevosRegistros = [nuevoRegistro, ...registros]
    setRegistros(nuevosRegistros)
    
    // Guardar en localStorage
    localStorage.setItem('registrosAcceso', JSON.stringify(nuevosRegistros))
    
    // Limpiar formulario
    setCurrentEntry({
      tipoUnidad: '',
      numeroUnidad: '',
      conductor: ''
    })
    setQrResult('')
    
    alert(`${tipo.toUpperCase()} registrada correctamente`)
  }

  // Funciones de configuración
  const toggleDarkMode = () => {
    const newConfig = { ...config, darkMode: !config.darkMode }
    setConfig(newConfig)
    localStorage.setItem('appConfig', JSON.stringify(newConfig))
  }

  const changeFontSize = (size: 'pequeño' | 'mediano' | 'grande') => {
    const newConfig = { ...config, fontSize: size }
    setConfig(newConfig)
    localStorage.setItem('appConfig', JSON.stringify(newConfig))
  }

  const toggleQRSection = () => {
    const newConfig = { ...config, showQRSection: !config.showQRSection }
    setConfig(newConfig)
    localStorage.setItem('appConfig', JSON.stringify(newConfig))
  }

  const imprimirBitacora = () => {
    if (registros.length === 0) {
      alert('No hay registros para imprimir')
      return
    }

    const fecha = new Date().toLocaleString('es-MX')
    const contenido = `
<!DOCTYPE html>
<html>
<head>
    <title>Bitácora - Control de Acceso</title>
    <style>
        body { 
            font-family: Arial, sans-serif; 
            margin: 20px; 
            line-height: 1.4;
        }
        .header { 
            text-align: center; 
            margin-bottom: 30px;
            border-bottom: 2px solid #333;
            padding-bottom: 10px;
        }
        .header h1 { 
            color: #333; 
            margin: 0;
        }
        .fecha { 
            color: #666; 
            font-size: 14px;
        }
        .registro { 
            margin-bottom: 15px; 
            padding: 10px;
            border: 1px solid #ddd;
            border-radius: 5px;
        }
        .registro-header { 
            font-weight: bold; 
            color: #333;
            margin-bottom: 5px;
        }
        .entrada { border-left: 4px solid #4CAF50; }
        .salida { border-left: 4px solid #FF9800; }
        .movimiento { 
            font-weight: bold;
            padding: 2px 8px;
            border-radius: 3px;
            font-size: 12px;
        }
        .movimiento.entrada { 
            background: #E8F5E8; 
            color: #4CAF50; 
        }
        .movimiento.salida { 
            background: #FFF3E0; 
            color: #FF9800; 
        }
        .total { 
            margin-top: 20px; 
            padding: 10px;
            background: #f5f5f5;
            text-align: center;
            font-weight: bold;
        }
        .print-button { 
            background: #2196F3; 
            color: white; 
            border: none; 
            padding: 10px 20px; 
            border-radius: 5px; 
            cursor: pointer; 
            font-size: 16px;
            margin: 20px auto;
            display: block;
        }
        .print-button:hover { 
            background: #0b7dda; 
        }
        @media print {
            body { margin: 0; }
            .no-print { display: none; }
            .print-button { display: none; }
        }
    </style>
</head>
<body>
    <div class="header">
        <h1>CONTROL DE ACCESO - PUERTO</h1>
        <p>Bitácora de Movimientos</p>
        <p class="fecha">Generado: ${fecha}</p>
    </div>
    
    <button class="print-button no-print" onclick="window.print()">
        🖨️ Imprimir Bitácora
    </button>
    
    ${registros.map(registro => `
        <div class="registro ${registro.tipoMovimiento}">
            <div class="registro-header">
                ${registro.timestamp} - 
                <span class="movimiento ${registro.tipoMovimiento}">
                    ${registro.tipoMovimiento.toUpperCase()}
                </span>
            </div>
            <div>
                <strong>Tipo:</strong> ${registro.tipoUnidad || 'N/A'}<br>
                <strong>Unidad:</strong> ${registro.numeroUnidad}<br>
                <strong>Conductor:</strong> ${registro.conductor || 'N/A'}
                ${registro.qrData ? `<br><strong>QR:</strong> ${registro.qrData}` : ''}
            </div>
        </div>
    `).join('')}
    
    <div class="total">
        Total de registros: ${registros.length}
    </div>
    
    <div class="no-print" style="margin-top: 20px; padding: 10px; background: #f0f8ff; border: 1px solid #0066cc; border-radius: 5px;">
        <p><strong>📝 Instrucciones:</strong></p>
        <p>1. Haz clic en el botón "🖨️ Imprimir Bitácora" arriba</p>
        <p>2. O usa Ctrl+P (Cmd+P en Mac) para imprimir</p>
        <p>3. Selecciona tu impresora y ajusta las opciones</p>
    </div>
</body>
</html>`

    const ventana = window.open('', '_blank', 'width=800,height=600,scrollbars=yes')
    if (ventana) {
      ventana.document.write(contenido)
      ventana.document.close()
      ventana.focus()
      
      // Intentar imprimir automáticamente después de un pequeño delay
      setTimeout(() => {
        try {
          ventana.print()
        } catch (error) {
          console.log('No se pudo imprimir automáticamente. El usuario puede usar el botón manual.')
        }
      }, 500)
    } else {
      alert('No se pudo abrir la ventana de impresión. Verifique que las ventanas emergentes estén permitidas.')
    }
  }

  return (
    <div className={`app ${config.darkMode ? 'dark-mode' : ''} font-size-${config.fontSize}`}>
      <header className="header">
        <div className="logo">
          <img 
            src="/images/Api.png" 
            alt="Logo API" 
            className="logo-image"
          />
          <h1>Control de Acceso - Puerto</h1>
        </div>
        <div className="header-controls">
          <div className="date-time">
            <Clock size={20} />
            <span>{new Date().toLocaleString('es-MX')}</span>
          </div>
          <button 
            onClick={() => setShowConfigMenu(!showConfigMenu)} 
            className="config-button"
            title="Configuración"
          >
            <Settings size={20} />
          </button>
        </div>
      </header>

      {/* Menú de Configuración */}
      {showConfigMenu && (
        <div className="config-overlay">
          <div className="config-menu">
            <div className="config-header">
              <h3>Configuración</h3>
              <button onClick={() => setShowConfigMenu(false)} className="close-button">
                <X size={20} />
              </button>
            </div>
            
            <div className="config-section">
              <h4>Apariencia</h4>
              <div className="config-option">
                <label>
                  <Moon size={16} />
                  Modo Oscuro
                </label>
                <button 
                  onClick={toggleDarkMode}
                  className={`toggle-button ${config.darkMode ? 'active' : ''}`}
                >
                  {config.darkMode ? 'ON' : 'OFF'}
                </button>
              </div>
              
              <div className="config-option">
                <label>
                  <Type size={16} />
                  Tamaño de Texto
                </label>
                <select 
                  value={config.fontSize} 
                  onChange={(e) => changeFontSize(e.target.value as any)}
                  className="config-select"
                >
                  <option value="pequeño">Pequeño</option>
                  <option value="mediano">Mediano</option>
                  <option value="grande">Grande</option>
                </select>
              </div>
            </div>

            <div className="config-section">
              <h4>Funciones</h4>
              <div className="config-option">
                <label>
                  <Camera size={16} />
                  Mostrar Escáner QR
                </label>
                <button 
                  onClick={toggleQRSection}
                  className={`toggle-button ${config.showQRSection ? 'active' : ''}`}
                >
                  {config.showQRSection ? 'ON' : 'OFF'}
                </button>
              </div>
              
              <button onClick={imprimirBitacora} className="print-button">
                <Printer size={16} />
                Imprimir Bitácora
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="main-content">
        {config.showQRSection && (
          <div className="scanner-section">
            <h2>Escanear Código QR</h2>
            
            <div className="video-container">
              <video
                ref={videoRef}
                className={`video-preview ${scanning ? 'active' : ''}`}
                autoPlay
                muted
                playsInline
              />
              {!scanning && (
                <div className="video-placeholder">
                  <Camera size={64} />
                  <p>Presiona "Iniciar Escaneo" para activar la cámara</p>
                </div>
              )}
            </div>

            <div className="scanner-controls">
              {!cameraSupported ? (
                <div className="camera-not-supported">
                  <p>⚠️ Cámara no disponible en este dispositivo</p>
                  <p><small>Para usar en móviles, necesita HTTPS</small></p>
                </div>
              ) : !scanning ? (
                <button onClick={startScanning} className="btn-primary">
                  <Camera size={20} />
                  Iniciar Escaneo
                </button>
              ) : (
                <button onClick={stopScanning} className="btn-secondary">
                  Detener Escaneo
                </button>
              )}
            </div>

            {cameraError && (
              <div className="camera-error">
                <p>⚠️ {cameraError}</p>
                {cameraError.includes('HTTPS') && (
                  <div className="https-instructions">
                    <p><strong>Para usar en móviles:</strong></p>
                    <ol>
                      <li>Desplegar la app con HTTPS</li>
                      <li>O usar un túnel como ngrok</li>
                      <li>O probar desde la computadora</li>
                    </ol>
                  </div>
                )}
              </div>
            )}

            {qrResult && (
              <div className="qr-result">
                <p><strong>QR Leído:</strong> {qrResult}</p>
              </div>
            )}
          </div>
        )}

        <div className="form-section">
          <h2>Información de la Unidad</h2>
          
          <div className="form-group">
            <label>Tipo de Unidad:</label>
            <select
              value={currentEntry.tipoUnidad}
              onChange={(e) => setCurrentEntry(prev => ({ ...prev, tipoUnidad: e.target.value }))}
            >
              <option value="">Seleccionar...</option>
              <option value="Camión">Camión</option>
              <option value="Trailer">Trailer</option>
              <option value="Contenedor">Contenedor</option>
              <option value="Automóvil">Automóvil</option>
              <option value="Otro">Otro</option>
            </select>
          </div>

          <div className="form-group">
            <label>Número de Unidad:</label>
            <input
              type="text"
              value={currentEntry.numeroUnidad}
              onChange={(e) => setCurrentEntry(prev => ({ ...prev, numeroUnidad: e.target.value }))}
              placeholder="Número o identificador"
            />
          </div>

          <div className="form-group">
            <label>Conductor:</label>
            <input
              type="text"
              value={currentEntry.conductor}
              onChange={(e) => setCurrentEntry(prev => ({ ...prev, conductor: e.target.value }))}
              placeholder="Nombre del conductor"
            />
          </div>

          <div className="buttons-container">
            <button onClick={() => registrarMovimiento('entrada')} className="btn-entrada">
              <LogIn size={20} />
              Registrar Entrada
            </button>
            <button onClick={() => registrarMovimiento('salida')} className="btn-salida">
              <LogOut size={20} />
              Registrar Salida
            </button>
          </div>
        </div>

        <div className="bitacora-section">
          <h2>Bitácora de Entradas ({registros.length})</h2>
          
          <div className="registros-list">
            {registros.length === 0 ? (
              <p className="no-registros">No hay registros aún</p>
            ) : (
              registros.slice(0, 10).map((registro) => (
                <div key={registro.id} className="registro-item">
                  <div className="registro-header">
                    <strong>{registro.timestamp}</strong>
                    <span className="registro-id">#{registro.id}</span>
                  </div>
                  <div className="registro-details">
                    <p><strong>Tipo:</strong> {registro.tipoUnidad || 'N/A'}</p>
                    <p><strong>Unidad:</strong> {registro.numeroUnidad}</p>
                    <p><strong>Conductor:</strong> {registro.conductor || 'N/A'}</p>
                    <p><strong>Movimiento:</strong> 
                      <span className={`movimiento-${registro.tipoMovimiento || 'entrada'}`}>
                        {(registro.tipoMovimiento || 'entrada').toUpperCase()}
                      </span>
                    </p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  )
}

export default App
