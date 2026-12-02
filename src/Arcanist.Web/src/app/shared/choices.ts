import { Component, input, output } from '@angular/core';
import { NgIcon, provideIcons } from '@ng-icons/core';
import { lucideCheck } from '@ng-icons/lucide';

/** One of the answers of a question, said in plain words. */
export interface Choice {
  value: string;
  title: string;
  help: string;
}

/** A question with a few answers, each a card that says what it does. */
@Component({
  selector: 'app-choices',
  imports: [NgIcon],
  providers: [provideIcons({ lucideCheck })],
  host: { class: 'block min-w-0' },
  template: `
    <div class="grid gap-2" role="radiogroup" [attr.aria-label]="label()">
      @for (choice of options(); track choice.value) {
        <button
          type="button"
          role="radio"
          class="flex items-start gap-3 rounded-lg border p-3 text-left text-sm transition-colors hover:bg-accent disabled:opacity-50"
          [class.border-primary]="value() === choice.value"
          [class.bg-accent]="value() === choice.value"
          [attr.aria-checked]="value() === choice.value"
          [disabled]="disabled()"
          (click)="chosen.emit(choice.value)"
        >
          <span
            class="mt-0.5 flex size-4 shrink-0 items-center justify-center rounded-full border"
            [class.border-primary]="value() === choice.value"
            [class.bg-primary]="value() === choice.value"
            [class.text-primary-foreground]="value() === choice.value"
          >
            @if (value() === choice.value) {
              <ng-icon name="lucideCheck" size="10" />
            }
          </span>
          <span class="grid min-w-0 gap-0.5">
            <span class="font-medium">{{ choice.title }}</span>
            <span class="text-muted-foreground">{{ choice.help }}</span>
          </span>
        </button>
      }
    </div>
  `,
})
export class Choices {
  readonly options = input.required<Choice[]>();
  readonly value = input<string | null>(null);
  readonly label = input<string>('');
  readonly disabled = input(false);
  readonly chosen = output<string>();
}
