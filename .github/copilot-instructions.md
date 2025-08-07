<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Sistema de Control de Acceso para Puerto

Este proyecto es una aplicación web para controlar el acceso de unidades a un puerto mediante la lectura de códigos QR.

## Tecnologías utilizadas:
- React con TypeScript
- Vite como herramienta de construcción
- @zxing/library para lectura de códigos QR
- Lucide React para iconos

## Funcionalidades principales:
1. Lectura de códigos QR usando la cámara del dispositivo
2. Formulario para capturar información de las unidades
3. Bitácora digital de todas las entradas
4. Interfaz responsive para usar en diferentes dispositivos

## Estructura del proyecto:
- Componente principal App.tsx maneja todo el flujo de la aplicación
- Almacenamiento local para persistir los registros
- Interfaz intuitiva para agentes de seguridad

## Instrucciones para desarrollo:
- Mantener la interfaz simple e intuitiva
- Asegurar que funcione en diferentes navegadores
- Optimizar para uso en tablets y dispositivos móviles
- Considerar la accesibilidad para los agentes
