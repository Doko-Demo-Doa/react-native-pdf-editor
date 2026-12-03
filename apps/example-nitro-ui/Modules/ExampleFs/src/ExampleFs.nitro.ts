import { Android, iOS, type HybridObject } from 'nitro-core';

export * from '#nitro/ExampleFs';

@iOS({ language: 'swift', implementation: { className: 'HybridExampleFs' } })
@Android({
  language: 'kotlin',
  implementation: { className: 'HybridExampleFs' },
})
export declare class ExampleFs extends HybridObject {
  public constructor();
  getTempDirectory(): string;
}
