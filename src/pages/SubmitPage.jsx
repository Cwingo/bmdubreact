import { PageHeading } from "../components/UI";
import SubmitBuildForm from "../components/SubmitBuildForm";
import photo from "../media/340i-garage.webp";
export default function SubmitPage() {
  return (
    <div className="wrapper interior">
      <PageHeading kicker="Community submissions" title="Add your build.">
        Tell the garage what you drive and what you changed. Include the numbers
        you have and leave the rest open.
      </PageHeading>
      <div className="submit-grid">
        <SubmitBuildForm />
        <aside className="submit-aside">
          <img src={photo} alt="A BMW 340i in a parking garage" />
          <div>
            <p className="eyebrow">From the archive</p>
            <h2>F30 340i</h2>
            <p>B58 · Rear-wheel drive · 93 octane</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
