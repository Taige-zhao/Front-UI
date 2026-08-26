import Image from "next/image";
import { ScrollReveal } from "@/hooks/use-scroll-reveal";

export function GatherInsights() {
  return (
    <ScrollReveal>
      <section className="row-with-background-and-list">
        <div className="content-row section-spacing !my-[80px] flex-col gap-12 md:flex-row md:items-center md:gap-0">
          <div className="col-offset-2 col-12">
            <div className="media-frame overflow-hidden rounded-sm">
              <Image
                src="/images/console-dashboard.png"
                alt="Scalera AI custom analytics dashboard"
                width={1536}
                height={1024}
                className="hidden h-auto w-full md:block"
              />
              <Image
                src="/images/console-mobile.png"
                alt="Scalera AI custom analytics dashboard"
                width={1536}
                height={1024}
                className="h-auto w-full md:hidden"
              />
            </div>
          </div>

          <div className="col-offset-1 col-8-5">
            <div className="large-type">
              <h3 className="mb-6 text-[28px] text-white">Gather insights</h3>
              <p className="mb-8 text-[16px] leading-[1.6] text-white">
                Build massively scalable, distributed, virtual environments and
                deploy effortlessly in custom dashboards, empowering management
                across the organization to run analyses in real-time.
              </p>
            </div>

            <div className="numbred-list space-y-6">
              <div className="list-item">
                <div className="number-pill">01</div>
                <div className="my-5">
                  <h4 className="m-0 text-[16px] text-white">Customizable</h4>
                </div>
                <p className="text-[14px] leading-[1.6] text-white/90">
                  Dashboards can be automatically built and are easily
                  customized.
                </p>
              </div>
              <div className="list-item">
                <div className="number-pill">02</div>
                <div className="my-5">
                  <h4 className="m-0 text-[16px] text-white">Interactive</h4>
                </div>
                <p className="text-[14px] leading-[1.6] text-white/90">
                  Put the power of advanced simulations directly in the
                  decision-maker’s hands.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>
    </ScrollReveal>
  );
}
