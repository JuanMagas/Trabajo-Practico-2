import { Directive, inject, input, Renderer2, signal } from '@angular/core';

@Directive({
  selector: '[appMostrarClave]',
  exportAs: 'mostrarClave',
  host: {
    type: 'button',
    '(click)': 'alternar()',
    '[attr.aria-pressed]': 'visible()',
    '[attr.aria-label]': "visible() ? 'Ocultar contraseña' : 'Mostrar contraseña'",
  },
})
export class MostrarClaveDirective {
  // input de contraseña del botón
  appMostrarClave = input.required<HTMLInputElement>();

  visible = signal(false);

  private renderer = inject(Renderer2);

  alternar() {
    this.visible.set(!this.visible());
    this.renderer.setAttribute(this.appMostrarClave(), 'type', this.visible() ? 'text' : 'password');
  }
}