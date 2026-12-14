import { Component } from '@angular/core';
import { By } from '@angular/platform-browser';
import { TestBed } from '@angular/core/testing';
import { describe, expect, it } from 'vitest';
import { AccordionContentDirective } from './accordion-content.directive';
import { AccordionHeaderDirective } from './accordion-header.directive';
import { AccordionItemDirective } from './accordion-item.directive';

@Component({
  standalone: true,
  imports: [AccordionItemDirective, AccordionHeaderDirective, AccordionContentDirective],
  template: `<particle-accordion-item header="Details" [open]="true" [disabled]="false">
    <ng-template particleAccordionHeader>Custom header</ng-template>
    <ng-template particleAccordionContent>Custom content</ng-template>
  </particle-accordion-item>`
})
class AccordionHostComponent {}

describe('Accordion directives', () => {
  it('captures item inputs and projected header and content templates', () => {
    const fixture = TestBed.configureTestingModule({imports: [AccordionHostComponent]})
      .createComponent(AccordionHostComponent);
    fixture.detectChanges();
    const item = fixture.debugElement.query(By.directive(AccordionItemDirective)).injector.get(AccordionItemDirective);

    expect(item.header).toBe('Details');
    expect(item.open).toBe(true);
    expect(item.disabled).toBe(false);
    expect(item.headerTemplate.templateRef).toBeTruthy();
    expect(item.content.templateRef).toBeTruthy();
  });
});