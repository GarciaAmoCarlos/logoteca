// Configuración de SVGO 4 para scripts/normalizar.
// Precisión de 3 decimales: invisible a cualquier tamaño de uso y mantiene los ficheros pequeños.
// Los ids los prefija normalizar después de SVGO, por eso aquí se dejan minimizar.
export default {
  multipass: true,
  floatPrecision: 3,
  js2svg: { indent: 0, pretty: false, finalNewline: true },
  plugins: [
    {
      name: 'preset-default',
      params: {
        overrides: {
          // El viewBox es obligatorio en la Logoteca.
          removeViewBox: false,
          // Los estilos ya los ha resuelto normalizar a atributos.
          inlineStyles: false,
        },
      },
    },
    'removeDimensions',
    'removeXlink',
    { name: 'removeAttrs', params: { attrs: ['data-name', 'class', 'svg:id', 'svg:version'] } },
  ],
};
