# Control de Acceso Puerto

Sistema web para control de acceso de unidades a puerto mediante lectura de códigos QR.

## 🚀 Características

- **Lectura de QR**: Escaneo de códigos QR usando la cámara del dispositivo
- **Registro digital**: Bitácora automática de todas las entradas
- **Interfaz intuitiva**: Diseño pensado para agentes de seguridad
- **Responsive**: Funciona en computadoras, tablets y móviles
- **Almacenamiento local**: Los registros se guardan automáticamente

## 🛠️ Tecnologías

- React 18 + TypeScript
- Vite (herramienta de construcción)
- @zxing/library (lectura de QR)
- Lucide React (iconos)
- CSS moderno con glassmorphism

## 📦 Instalación

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo
npm run dev

# Construir para producción
npm run build
```

## 🎯 Uso

1. **Escanear QR**: 
   - Presiona "Iniciar Escaneo"
   - Permite acceso a la cámara
   - Acerca el código QR a la cámara

2. **Completar información**:
   - Selecciona el tipo de unidad
   - Verifica el número de unidad
   - Ingresa el nombre del conductor

3. **Registrar entrada**:
   - Presiona "Registrar Entrada"
   - La información se guarda automáticamente
   - Aparece en la bitácora

## 📋 Formato del código QR

El sistema puede leer códigos QR en formato JSON:

```json
{
  "tipoUnidad": "Camión",
  "numeroUnidad": "ABC-123",
  "conductor": "Juan Pérez"
}
```

O simplemente texto plano con el número de unidad.

## 🔧 Configuración

El puerto de desarrollo es 3000. Para cambiar:

```javascript
// vite.config.ts
server: {
  port: 3001, // Cambiar aquí
  host: true
}
```

## 📱 Uso en Móviles

⚠️ **Importante para móviles**: Los navegadores móviles requieren HTTPS para acceso a cámara.

### Soluciones:
1. **Usar en computadora**: Funciona perfectamente con `http://localhost:3001`
2. **Para móviles**: Ver archivo `GUIA-MOVILES.md` para configurar HTTPS
3. **Producción**: Desplegar en Vercel/Netlify con HTTPS automático

### Si no funciona la cámara:
- Verificar permisos del navegador
- Usar navegador Chrome
- Asegurar buena iluminación
- Ver mensajes de error en pantalla

## 🚢 Despliegue

```bash
# Construir aplicación
npm run build

# Los archivos estarán en la carpeta 'dist'
```

## 👥 Para Agentes de Seguridad

### Pasos para registrar una unidad:

1. Abrir la aplicación en el navegador
2. Hacer clic en "Iniciar Escaneo"
3. Apuntar la cámara al código QR de la unidad
4. Completar los datos faltantes si es necesario
5. Presionar "Registrar Entrada"
6. Verificar que aparezca en la bitácora

### Solución de problemas:

- **No funciona la cámara**: Verificar permisos del navegador
- **No lee el QR**: Asegurar buena iluminación y enfoque
- **Pantalla en blanco**: Actualizar la página

## 🔒 Seguridad

- Los datos se almacenan localmente en el navegador
- No se envía información a servidores externos
- Acceso a cámara solo durante el escaneo

## 📞 Soporte

Para problemas técnicos o mejoras, contactar al equipo de desarrollo.
