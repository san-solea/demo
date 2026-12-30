import { defineForm, defineSite } from 'sansolea'

export default defineSite({
  site: 'sansolea-demo.seacomoseo.workers.dev',
  project: 'sansolea-demo',
  repo: 'san-solea/demo',
  // Google o un código por correo para entrar en /admin/, además de GitHub.
  access: true,
  publish: { notify: ['intiagente@gmail.com'], maintenance: ['intiagente@gmail.com'] },
  panel: { contact: 'info@seacomoseo.com' },
  forms: [
    defineForm({
      id: 'contacto',
      leadContact: true,
      lang: 'es',
      subject: 'Contacto desde la demo',
      to: ['intiagente@gmail.com'],
      fields: [
        { name: 'nombre', type: 'text', label: 'Nombre', required: true },
        { name: 'email', type: 'email', label: 'Correo', required: true },
        { name: 'mensaje', type: 'area', label: 'Mensaje', required: true },
        { name: 'adjunto', type: 'file', label: 'Adjunto', max: 2, accept: 'image/*,application/pdf' },
        { name: 'newsletter', type: 'checkbox', label: 'Quiero recibir novedades' },
        { name: 'motivo', type: 'select', label: 'Motivo', options: ['Presupuesto', 'Soporte'] },
        { name: 'detalle', type: 'text', label: 'Detalle del presupuesto', showIf: '{motivo} = Presupuesto' }
      ]
    }),
    defineForm({
      id: 'inscripcion-prueba',
      lang: 'es',
      subject: 'Inscripción de prueba',
      to: ['intiagente@gmail.com'],
      fields: [{ name: 'nombre', type: 'text', label: 'Nombre', required: true }]
    })
  ]
})
