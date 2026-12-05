import { TestBed } from '@angular/core/testing';
import { I18n } from '../../core/i18n/i18n';
import type { FrontendFieldsFragment as Frontend } from '../../graphql/generated/graphql';
import { FrontendPacks } from './frontend-packs';

const player = (state: string, error: string | null = null) =>
  ({
    id: 'p',
    packs: [
      {
        id: 'hd',
        name: 'HD',
        description: null,
        url: 'https://x/models.json',
        state,
        files: 1,
        totalFiles: 2,
        bytes: 5,
        totalBytes: 10,
        error,
      },
    ],
  }) as unknown as Frontend;

describe('FrontendPacks', () => {
  async function create(frontend: Frontend) {
    await TestBed.inject(I18n).ready();
    const fixture = TestBed.createComponent(FrontendPacks);
    fixture.componentRef.setInput('frontend', frontend);
    fixture.detectChanges();
    const buttons = () =>
      [...fixture.nativeElement.querySelectorAll('button')] as HTMLButtonElement[];
    return { fixture, buttons };
  }

  afterEach(() => vi.useRealTimers());

  it('offers to keep what is not kept, and to update or delete what is', async () => {
    const { fixture, buttons } = await create(player('NOT_STORED'));
    const asked: string[] = [];
    fixture.componentInstance.store.subscribe((id) => asked.push(`store ${id}`));
    fixture.componentInstance.remove.subscribe((id) => asked.push(`remove ${id}`));
    expect(buttons().length).toBe(1);
    buttons()[0].click();

    fixture.componentRef.setInput('frontend', player('STORED'));
    fixture.detectChanges();
    expect(buttons().length).toBe(2);
    buttons()[1].click();
    expect(asked).toEqual(['store hd', 'remove hd']);
  });

  it('asks for the list again while it downloads, and not once it is kept', async () => {
    vi.useFakeTimers();
    const { fixture } = await create(player('DOWNLOADING'));
    let polls = 0;
    fixture.componentInstance.poll.subscribe(() => polls++);
    vi.advanceTimersByTime(2100);
    expect(polls).toBe(1);
    // A reading with no news leaves the input as it was: it goes on asking.
    vi.advanceTimersByTime(4000);
    expect(polls).toBe(3);

    fixture.componentRef.setInput('frontend', player('STORED'));
    fixture.detectChanges();
    vi.advanceTimersByTime(10_000);
    expect(polls).toBe(3);
  });
});
