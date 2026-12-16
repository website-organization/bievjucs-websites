import { courses } from "./courses";

export default function CourseComparison() {
  return (
    <section className="course-comparison" aria-labelledby="vergleich">
      <h2 id="vergleich">Drei Wege, Ihr Können zu erweitern</h2>
      <div className="course-table">
        <div className="course-labels" aria-hidden="true">
          <span>Kurs</span>
          <span>Voraussetzung</span>
          <span>Dauer</span>
          <span>Preis</span>
          <span>Ergebnis / Abschluss</span>
        </div>
        {courses.map((course, index) => (
          <article className="course-summary" key={course.id}>
            <h3>
              <span>0{index + 1}</span>
              <a href={"#" + course.id}>{course.short}</a>
            </h3>
            <dl>
              <div>
                <dt>Voraussetzung</dt>
                <dd>{course.prerequisite}</dd>
              </div>
              <div>
                <dt>Dauer</dt>
                <dd>{course.duration}</dd>
              </div>
              <div>
                <dt>Preis</dt>
                <dd className="course-price">{course.price}</dd>
              </div>
              <div>
                <dt>Ergebnis / Abschluss</dt>
                <dd>{course.certificate}</dd>
              </div>
            </dl>
          </article>
        ))}
      </div>
    </section>
  );
}
