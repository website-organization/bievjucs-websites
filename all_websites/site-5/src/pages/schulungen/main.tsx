import genail from "../../../assets/original-297133b683e8d40fa652.png?url";
import { AppointmentForm } from "../../components/AppointmentForm";
import CourseComparison from "./CourseComparison";
import CourseDetails from "./CourseDetails";
import { courses, introduction } from "./courses";
import "./schulungen.css";
import "./comparison.css";
import "./responsive.css";

export default function Schulungen() {
  return (
    <main id="hauptinhalt" className="training-page" tabIndex={-1}>
      <div className="training-hero">
        <p className="training-eyebrow">GENAIL COSMETIC · SCHULUNGEN</p>
        <h1>Lashes-Schulungen</h1>
        <p className="training-lead">
          Einsteigen, Produkte kennenlernen oder Ihre Technik verfeinern: Finden Sie die Schulung, die zu Ihrem Ausbildungsstand passt.
        </p>
        <nav className="course-nav" aria-label="Schulungsangebote">
          {courses.map((course) => (
            <a key={course.id} href={"#" + course.id}>
              {course.short}
            </a>
          ))}
        </nav>
      </div>
      <CourseComparison />
      <section className="training-organization" aria-labelledby="organisation">
        <div>
          <h2 id="organisation">Persönlich lernen</h2>
          <p>{introduction[0]}</p>
          <p>{introduction[1]}</p>
          <p>{introduction[2]}</p>
        </div>
        <img src={genail} width="203" height="57" alt="GENAIL Cosmetics" />
      </section>
      <CourseDetails />
      <section className="training-request" id="anfrage" aria-labelledby="anfrage-title">
        <p className="training-eyebrow">IHR NÄCHSTER SCHRITT</p>
        <h2 id="anfrage-title">Schulungstermin anfragen</h2>
        <p>Nennen Sie im Terminwunsch bitte auch die gewünschte Schulung.</p>
        <AppointmentForm />
      </section>
    </main>
  );
}
