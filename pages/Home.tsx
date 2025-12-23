
import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Calendar, Activity, Users } from 'lucide-react';

const Home: React.FC = () => {
  return (
    <div className="bg-slate-50">
      {/* Hero Section */}
      <section className="relative bg-white overflow-hidden py-20 lg:py-32">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:flex lg:items-center gap-16">
            <div className="lg:w-1/2">
              <h1 className="text-4xl lg:text-6xl font-bold text-slate-900 leading-tight mb-6">
                Your Health, <span className="text-teal-600">Unified</span> and Accessible.
              </h1>
              <p className="text-lg text-slate-600 mb-8 max-w-lg leading-relaxed">
                Connect with world-class specialists, manage your digital medical history, and book appointments in seconds. All in one secure platform.
              </p>
              <div className="flex flex-wrap gap-4">
                <Link to="/register" className="bg-teal-600 text-white px-8 py-4 rounded-xl font-bold hover:bg-teal-700 transition shadow-lg shadow-teal-100">
                  Get Started for Free
                </Link>
                <Link to="/doctors" className="border-2 border-slate-200 text-slate-700 px-8 py-4 rounded-xl font-bold hover:border-teal-600 hover:text-teal-600 transition">
                  Browse Specialists
                </Link>
              </div>
            </div>
            <div className="hidden lg:block lg:w-1/2">
              <img src="https://picsum.photos/600/400" alt="Healthcare" className="rounded-2xl shadow-2xl" />
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 max-w-7xl mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-3xl font-bold text-slate-900 mb-4">Why MyHealthProject?</h2>
          <p className="text-slate-600">The modern standard for healthcare management</p>
        </div>
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {[
            { icon: <Calendar className="text-teal-600" />, title: "Instant Booking", desc: "Real-time scheduling with your preferred doctors." },
            { icon: <ShieldCheck className="text-teal-600" />, title: "Secure Vault", desc: "Encrypted storage for your medical records and lab results." },
            { icon: <Activity className="text-teal-600" />, title: "Health Tracking", desc: "Monitor your vitals and health history across time." },
            { icon: <Users className="text-teal-600" />, title: "Role Management", desc: "Dedicated dashboards for Patients, Doctors, and Staff." },
          ].map((feat, i) => (
            <div key={i} className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition">
              <div className="bg-teal-50 w-12 h-12 flex items-center justify-center rounded-xl mb-6">
                {feat.icon}
              </div>
              <h3 className="font-bold text-lg text-slate-900 mb-2">{feat.title}</h3>
              <p className="text-slate-600 text-sm leading-relaxed">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Social Proof */}
      <section className="bg-slate-100 py-16 text-center">
        <div className="max-w-7xl mx-auto px-4">
          <p className="text-slate-500 font-semibold mb-8 uppercase tracking-widest text-xs">Trusted by leading medical institutions</p>
          <div className="flex flex-wrap justify-center items-center gap-12 opacity-50 grayscale">
            <span className="text-2xl font-bold">HealthCorp</span>
            <span className="text-2xl font-bold">MediNexus</span>
            <span className="text-2xl font-bold">CityClinics</span>
            <span className="text-2xl font-bold">BioVitals</span>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
