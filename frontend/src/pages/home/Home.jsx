import { useNavigate } from "react-router-dom";
import homeimg from "../../assets/home/home.png";

export default function Home() {
  const navigate = useNavigate();

  return (
    <div className="md:min-h-screen bg-gray-100 md:pt-20">
      {/* Hero Section */}
      <section>
        <div className="flex flex-col md:flex-row items-center justify-between p-8 md:p-12">
          <div className="w-full md:w-1/2 text-center md:text-left">
            <h1 className="text-3xl md:text-6xl font-bold mb-4 text-gray-800">
              Unlock Your Dream Job <br />{" "}
              <span className="text-orange-500">One Step Away!</span>
            </h1>
            <p className="text-gray-600 text-lg md:text-2xl mb-6 font-semibold">
              A world of opportunities awaits you. <br />
              1000+ Jobs in top industries.
            </p>
            <p className="text-gray-500 text-sm md:text-lg mb-6">
              Whether you are just starting out or looking for the next big
              opportunity, we have got you covered. Apply for your dream job
              today.
            </p>
            <button
              onClick={() => navigate("/about")}
              className="bg-orange-500 hover:bg-orange-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md transition-all duration-300"
            >
              Apply Now
            </button>
          </div>
          <div className="flex justify-center md:justify-start w-full md:w-1/2 mb-6 md:mb-0">
            <img
              src={homeimg}
              alt="Home Cover"
              className="max-w-full h-auto px-4 md:px-12"
            />
          </div>
        </div>
      </section>

      {/* Additional Section with Simple Text */}
      <section className="bg-white py-16 px-8">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-orange-500 mb-8">
            Why Choose Us?
          </h2>
          <p className="text-gray-600 text-lg mb-6">
            We offer an easy and efficient way to find jobs that match your
            skills and career goals. Our platform connects you with top
            employers in the industry.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-12">
            <div className="p-6 bg-gray-100 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                Easy to Use
              </h3>
              <p className="text-gray-600">
                Our platform is user-friendly, making it simple to apply for
                jobs and track your progress.
              </p>
            </div>
            <div className="p-6 bg-gray-100 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                Trusted Employers
              </h3>
              <p className="text-gray-600">
                We partner with reputable companies who are actively hiring.
                You’re only a click away from your next job.
              </p>
            </div>
            <div className="p-6 bg-gray-100 rounded-lg shadow-md">
              <h3 className="text-xl font-semibold text-gray-800 mb-3">
                Wide Range of Jobs
              </h3>
              <p className="text-gray-600">
                From tech to marketing, explore various roles and industries
                based on your interests and skillset.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Contact Section */}
      <section className="bg-gray-200 py-16 px-8">
        <div className="max-w-6xl mx-auto text-center">
          <h2 className="text-3xl md:text-4xl font-bold text-orange-500 mb-8">
            Have Questions?
          </h2>
          <p className="text-gray-600 text-lg mb-6">
            Feel free to reach out to us for any inquiries or support. We are
            here to help you with your job search!
          </p>
          <button
            onClick={() => navigate("/contact")}
            className="bg-orange-500 hover:bg-orange-700 text-white font-semibold py-3 px-6 rounded-lg shadow-md transition-all duration-300"
          >
            Contact Us
          </button>
        </div>
      </section>
    </div>
  );
}
