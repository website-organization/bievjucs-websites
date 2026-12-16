import { courses, headings } from "./courses";

export default function CourseDetails() {
  return (
    <div className="course-details">
      {courses.map((course, index) => (
        <section className="course-section" id={course.id} key={course.id} aria-labelledby={course.id + "-title"}>
          <div className="course-heading">
            <span className="course-number">0{index + 1}</span>
            <div>
              <h2 id={course.id + "-title"}>{course.title}</h2>
              <p className="course-price">{course.price}</p>
            </div>
          </div>
          <div className="course-body">
            <p className="course-intro">{course.intro}</p>
            {course.paragraphs.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <h3>{headings.topics}</h3>
            <ul className="course-topics">
              {course.topics.map((text) => (
                <li key={text}>{text.replace(/^- /, "")}</li>
              ))}
            </ul>
            {course.stages.length > 0 && <h3>{headings.schedule}</h3>}
            {course.stages.map((stage) => (
              <div className="course-day" key={stage.title}>
                <h4>{stage.title}</h4>
                <p>{stage.text}</p>
              </div>
            ))}
            {course.after.map((text) => (
              <p key={text}>{text}</p>
            ))}
            {course.included.length > 0 && (
              <aside className="course-included" aria-label="Enthaltene Leistungen">
                <h3>{headings.included}</h3>
                {course.included.map((text) => (
                  <p key={text}>{text}</p>
                ))}
              </aside>
            )}
          </div>
        </section>
      ))}
    </div>
  );
}
