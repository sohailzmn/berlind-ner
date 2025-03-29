import React from 'react';

const AboutSection: React.FC = () => {
  return (
    <section id="about" className="section-padding">
      <div className="container-custom">
        <div className="flex flex-col lg:flex-row gap-12 items-center">
          <div className="lg:w-1/2 animate-on-scroll">
            <h2 className="text-3xl md:text-4xl font-bold mb-6">Über Berlin Döner</h2>
            <p className="text-lg text-gray-700 mb-6">
              Berlin Döner in Neumünster steht für authentischen Berliner Döner Kebab in seiner besten Form. 
              Unser Ziel ist es, die wahre Essenz des beliebten Street Foods zu bewahren und gleichzeitig höchste Qualität zu bieten.
            </p>
            <p className="text-lg text-gray-700 mb-6">
              Was uns besonders macht, ist die Kombination aus traditionellen Rezepten, handverlesenen Zutaten und liebevoller Zubereitung. 
              Unser Fleisch wird täglich frisch am Spieß zubereitet, die Saucen nach Hausrezept hergestellt und das Brot von lokalen Bäckereien bezogen.
            </p>
            <p className="text-lg text-gray-700">
              Bei Berlin Döner erleben Sie nicht nur einen Döner – Sie erleben ein Stück Berlin mitten in Neumünster. 
              Unser freundliches Team freut sich darauf, Sie mit kulinarischen Köstlichkeiten zu verwöhnen.
            </p>
          </div>
          
          <div className="lg:w-1/2 animate-on-scroll">
            <div className="grid grid-cols-2 gap-4">
              <div className="rounded-xl overflow-hidden shadow-lg aspect-square">
                <img 
                  src="/überuns.jpg" 
                  alt="Frische Zutaten"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                />
              </div>
              <div className="rounded-xl overflow-hidden shadow-lg aspect-square">
                <img 
                  src="/überuns2.jpg" 
                  alt="Döner Zubereitung"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                />
              </div>
              <div className="rounded-xl overflow-hidden shadow-lg aspect-square">
                <img 
                  src="/überuns3.jpg" 
                  alt="Leckeres Essen"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                />
              </div>
              <div className="rounded-xl overflow-hidden shadow-lg aspect-square">
                <img 
                  src="/überuns4.jpg" 
                  alt="Restaurant Atmosphäre"
                  className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection;
