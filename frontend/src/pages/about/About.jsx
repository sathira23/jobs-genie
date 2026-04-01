import { useNavigate } from "react-router-dom";
import { Button } from "flowbite-react";
import about1 from "../../assets/about/about1.png";
import about2 from "../../assets/about/about2.png";
import about3 from "../../assets/about/about3.png";
import about4 from "../../assets/about/about4.png";

const About = () => {
  const navigate = useNavigate();

  return (
    <div className="bg-gray-100 min-h-screen p-8">
      <div className="text-center mb-8">
        <h1 className="text-5xl font-bold text-orange-500 mb-4">About Us</h1>
        <p className="text-lg text-gray-600 mb-8 px-10">
          Weekend UX, is a UI/UX Design Academy in Delhi involved in User
          Experience and User Interface Training and Consulting. It was started
          in 2023 and passionate towards User Interface Design/ User Experience
          Design, Human Computer Interaction Design. Humanoid is gushing towards
          competence to acquire knowledge and have a wide understanding towards
          the sphere through the foremost courses in the area of UI/UX Design,
          by strengthening up your skills, for your golden future
        </p>
      </div>

      <div className="text-center mb-8">
        <h1 className="text-5xl font-bold text-orange-500 mb-4">
          Unlock Your Dream Job!
        </h1>
        <p className="text-lg text-gray-600 mb-8">
          Explore different opportunities for career growth!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
        {/* Card 1 - Internship or Undergraduate */}
        <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
          <img src={about1} alt="Internship" className="h-40 mb-4" />
          <h2 className="text-xl font-semibold mb-4">Need an Internship</h2>
          <p className="text-gray-600 mb-4">
            Grow up your skills by online courses with e-learning.
          </p>
          <Button
            onClick={() => navigate("/jobs")}
            className="bg-orange-500 hover:bg-orange-700 text-white w-full"
          >
            Get an Internship
          </Button>
        </div>

        {/* Card 2 - Job Search */}
        <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
          <img src={about2} alt="Job" className="h-40 mb-4" />
          <h2 className="text-xl font-semibold mb-4">Need a JOB</h2>
          <p className="text-gray-600 mb-4">
            Grow up your skills by online courses with e-learning.
          </p>
          <Button
            onClick={() => navigate("/jobs")}
            className="bg-orange-500 hover:bg-orange-700 text-white w-full"
          >
            Get a Job
          </Button>
        </div>

        {/* Card 3 - Consult */}
        <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
          <img src={about3} alt="Consult" className="h-40 mb-4" />
          <h2 className="text-xl font-semibold mb-4">Need a Consult</h2>
          <p className="text-gray-600 mb-4">
            Get valuable insights into your desired field by consulting with
            experts.
          </p>
          <Button
            onClick={() => navigate("/consultants")}
            className="bg-orange-500 hover:bg-orange-700 text-white w-full"
          >
            Get a Consult
          </Button>
        </div>

        {/* Card 4 - Course */}
        <div className="bg-white p-6 rounded-lg shadow-md flex flex-col items-center">
          <img src={about4} alt="Course" className="h-40 mb-4" />
          <h2 className="text-xl font-semibold mb-4">Need a Course</h2>
          <p className="text-gray-600 mb-4">
            Grow up your skills with online courses with e-learning.
          </p>
          <Button
            onClick={() => navigate("/courses")}
            className="bg-orange-500 hover:bg-orange-700 text-white w-full"
          >
            Go to Course
          </Button>
        </div>
      </div>
    </div>
  );
};

export default About;
