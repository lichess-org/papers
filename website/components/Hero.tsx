import ResearchOverviewGraphic from '~/components/ResearchOverviewGraphic';
import { tw } from '~/lib/utils';

type Props = {
  title: string;
  subtitle: string;
};

export default function Hero({ title, subtitle }: Props) {
  return (
    <section
      className={tw(
        'border-rule relative isolate flex min-h-60 items-center justify-start gap-8 overflow-hidden border-b py-6',
        'max-lg:min-h-[230px]',
        'max-sm:min-h-0 max-sm:flex-col max-sm:items-start'
      )}
      aria-labelledby="page-title">
      <div className="min-w-0 flex-1 max-sm:w-full">
        <h1
          id="page-title"
          className={tw(
            'font-slab m-0 text-[clamp(40px,5vw,65px)] leading-[1.04] font-semibold tracking-tight text-balance',
            'max-sm:text-[clamp(38px,11vw,52px)]'
          )}>
          {title}
        </h1>
        <p className="text-muted mt-4 mb-0 leading-[1.6] max-sm:mt-3 max-sm:text-sm">{subtitle}</p>
      </div>
      <ResearchOverviewGraphic className="w-[30%] max-w-[340px] min-w-[250px] max-lg:min-w-[220px] max-sm:hidden max-sm:w-[52%]" />
    </section>
  );
}
