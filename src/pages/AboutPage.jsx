import { PageHeading } from "../components/UI";
import ContactForm from "../components/ContactForm";
import about from "../media/about.webp";
export default function AboutPage() {
  return (
    <div className="wrapper interior">
      <PageHeading kicker="Behind the registry" title="About BMDub.">
        An independent garage for the details that rarely fit in a photo
        caption.
      </PageHeading>
      <div className="about-grid">
        <div className="about-story">
          <img src={about} alt="Chris Wingo’s BMW at a fueling station" />
          <div>
            <p className="eyebrow">
              <b />
              Creator’s note
            </p>
            <h2>Chris Wingo</h2>
            <p>
              I started BMDub as a student project for BMW enthusiasts. I wanted
              a place to see what went into a build, from the hardware under the
              hood to the numbers an owner records.
            </p>
            <a
              className="underlink"
              href="https://github.com/Cwingo/bmdubreact"
            >
              View the project on GitHub
            </a>
          </div>
        </div>
        <ContactForm />
      </div>
    </div>
  );
}
