import React from 'react';
import { Button } from '@/components/ui/button';
import { Clock, MapPin, Star, Phone } from 'lucide-react';

const Hero: React.FC = () => {
  return (
    <section id="home" className="relative min-h-screen flex items-center">
      {/* Background Image with Gradient Overlay */}
      <div className="absolute inset-0">
        <div 
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: 'url("/Doener-1024x731.jpg")',
            backgroundPosition: 'center 40%',
            filter: 'brightness(0.8)'
          }}
        />
        <div 
          className="absolute inset-0"
          style={{
            background: 'linear-gradient(135deg, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0.4) 100%)'
          }}
        />
      </div>

      {/* Content */}
      <div className="container-custom relative z-10 mt-16">
        <div className="max-w-4xl backdrop-blur-sm bg-black/30 p-8 rounded-2xl border border-white/10">
          {/* Google Rating */}
          <div className="flex items-center gap-2 mb-6 bg-white/10 w-fit px-4 py-2 rounded-full">
            <Star className="text-yellow-400" fill="currentColor" size={20} />
            <span className="text-yellow-400 font-medium">4.8/5 Bewertung auf Google</span>
          </div>
          
          <h1 className="text-4xl md:text-5xl lg:text-7xl font-bold mb-6 text-white">
            Der beste <span className="text-doner-red">Döner Kebab</span><br />
            in Neumünster
          </h1>
          
          <p className="text-lg md:text-xl mb-8 text-gray-100 max-w-3xl">
            Entdecken Sie den authentischen Geschmack Berlins in Neumünster. Unsere 
            hausgemachten Soßen, frisch gebackenes Brot und sorgfältig ausgewähltes 
            Fleisch machen jeden Bissen zu einem besonderen Erlebnis.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 mb-12">
            <Button 
              className="bg-doner-red hover:bg-doner-red/90 text-white text-lg py-6 px-8 shadow-lg"
              onClick={() => document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth' })}
            >
              Speisekarte ansehen
            </Button>
            <Button 
              variant="outline"
              className="border-2 border-white bg-white/5 hover:bg-white/20 text-white text-lg py-6 px-8 shadow-lg transition-all duration-300"
              onClick={() => window.location.href = 'tel:+4943218770616'}
            >
              <Phone className="mr-2" />
              Jetzt bestellen
            </Button>
          </div>

          {/* Info Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Opening Hours */}
            <div className="bg-black/40 rounded-xl p-6 border border-white/20 hover:bg-black/50 transition-all duration-300">
              <Clock className="text-doner-red mb-3" size={24} />
              <h3 className="font-semibold text-lg mb-2 text-white">Öffnungszeiten</h3>
              <p className="text-gray-200">Mo-Sa: 11:00 – 22:00 Uhr</p>
              <p className="text-gray-200">So: 12:00 – 22:00 Uhr</p>
            </div>
            
            {/* Address */}
            <div className="bg-black/40 rounded-xl p-6 border border-white/20 hover:bg-black/50 transition-all duration-300">
              <MapPin className="text-doner-red mb-3" size={24} />
              <h3 className="font-semibold text-lg mb-2 text-white">Adresse</h3>
              <p className="text-gray-200">Wasbeker Straße 94</p>
              <p className="text-gray-200">24534 Neumünster</p>
            </div>
            
            {/* Highlights */}
            <div className="bg-black/40 rounded-xl p-6 border border-white/20 hover:bg-black/50 transition-all duration-300">
              <Star className="text-doner-red mb-3" size={24} />
              <h3 className="font-semibold text-lg mb-2 text-white">Highlights</h3>
              <p className="text-gray-200">✓ Hausgemachte Soßen</p>
              <p className="text-gray-200">✓ Frisches Gemüse</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

export default Hero;