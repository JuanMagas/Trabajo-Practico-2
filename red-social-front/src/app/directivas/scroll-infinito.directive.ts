import { Directive, ElementRef, inject, OnDestroy, OnInit, output } from '@angular/core';

// <div appScrollInfinito (visible)="cargarMas()">: avisa cuando el elemento entra en pantalla.
// Se pone al final de una lista: cuando el usuario llega abajo, se piden más elementos.
@Directive({ selector: '[appScrollInfinito]' })
export class ScrollInfinitoDirective implements OnInit, OnDestroy {
  visible = output<void>();

  private elemento = inject<ElementRef<HTMLElement>>(ElementRef).nativeElement;
  private observador?: IntersectionObserver;

  ngOnInit() {
    // IntersectionObserver: el navegador avisa cuando el elemento aparece en la pantalla.
    // rootMargin: se dispara 300 px antes de llegar, así la carga empieza antes de tocar el fondo.
    this.observador = new IntersectionObserver(
      ([entrada]) => {
        if (entrada.isIntersecting) {
          this.visible.emit();
        }
      },
      { rootMargin: '300px' },
    );
    this.observador.observe(this.elemento);
  }

  ngOnDestroy() {
    this.observador?.disconnect();
  }
}