import { Arrival } from "@/components/Arrival";
import { Glance } from "@/components/Glance";
import { Hero } from "@/components/Hero";
import { Mirror } from "@/components/Mirror";
import { Story } from "@/components/Story";
import { LINKS } from "@/components/links";

export default function Home() {
  return (
    <>
      <header className="site">
        <a href="#top" className="wordmark">
          Attentia
        </a>
        <nav aria-label="Page">
          <a href="#how">How it works</a>
          <a href="#story">Story</a>
          <a href="#device">Device</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>
      <main id="top">
        <Hero />

        <section className="why">
          <p className="why-text">
            Prahaas Nukala lost a close friend to a distracted driving crash. Attentia is what came next: a camera that
            watches the driver, and speaks up while there is still time to look back at the road.
          </p>
          <figure>
            <img src="/images/prahaas-nukala.webp" alt="Prahaas Nukala in a dark suit and striped tie" width={500} height={500} loading="lazy" />
            <figcaption>
              Prahaas Nukala, founder. <a href={LINKS.linkedin}>LinkedIn</a>
            </figcaption>
          </figure>
        </section>

        <Mirror />
        <Glance />
        <Story />

        <section className="device" id="device">
          <div className="device-shot">
            <img src="/images/dm1.webp" alt="Design render of the Attentia DM-1, a slim pale unit with one round camera lens" width={900} height={502} loading="lazy" />
          </div>
          <div className="device-copy">
            <h2>The DM-1</h2>
            <p>This is the design for the version you&rsquo;ll be able to buy. It isn&rsquo;t on sale yet.</p>
            <dl>
              <div>
                <dt>Does it record me?</dt>
                <dd>No. The camera feed is read on the device and thrown away. No video is saved or sent anywhere.</dd>
              </div>
              <div>
                <dt>Does it work at night?</dt>
                <dd>Yes. It lights your face with infrared, which the camera can see and you can&rsquo;t.</dd>
              </div>
              <div>
                <dt>What will it cost?</dt>
                <dd>The planned price is $165, plus $3.99 a month for the app.</dd>
              </div>
            </dl>
          </div>
        </section>

        <Arrival />
      </main>
    </>
  );
}
