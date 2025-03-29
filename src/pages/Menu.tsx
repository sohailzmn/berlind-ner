import React from 'react';
import Layout from '@/components/Layout';
import MenuSection from '@/components/MenuSection';
import { Button } from '@/components/ui/button';
import { Phone } from 'lucide-react';

const Menu: React.FC = () => {
  return (
    <Layout>
      <div className="container-custom py-16 mt-16">
        <div className="text-center mb-12">
          <h1 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-4">
            Unsere <span className="text-doner-red">Speisekarte</span>
          </h1>
          <p className="text-lg text-gray-700 mb-8 max-w-3xl mx-auto">
            Alle Gerichte werden frisch mit hochwertigen Zutaten zubereitet. 
            Wählen Sie aus unserem vielfältigen Angebot an Döner, Hähnchen, Pizza und mehr.
          </p>
          
          <Button 
            className="bg-doner-red hover:bg-doner-red/90 text-white text-lg mb-12"
            onClick={() => window.location.href = 'tel:+4943218770616'}
          >
            <Phone className="mr-2" />
            Jetzt bestellen: +49 4321 8770616
          </Button>
        </div>
        
        <MenuSection />
      </div>
    </Layout>
  );
};

export default Menu;
