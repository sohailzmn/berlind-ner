import React from 'react';

interface MenuItem {
  id: number;
  name: string;
  description?: string;
  price: string;
  extraInfo?: string;
}

interface MenuCategory {
  title: string;
  items: MenuItem[];
  bgColor?: string;
  textColor?: string;
}

const MenuSection: React.FC = () => {
  const menuCategories: MenuCategory[] = [
    {
      title: "DÖNER",
      bgColor: "bg-red-600",
      textColor: "text-white",
      items: [
        { id: 1, name: "Döner im Fladenbrot", description: "mit Salat und Sauce", price: "6,50 €" },
        { id: 2, name: "Döner Big im Fladenbrot", price: "8,00 €" },
        { id: 3, name: "Kinder Döner", description: "im Fladenbrot mit Salat und Sauce", price: "5,50 €" },
        { id: 4, name: "Dürüm Döner", description: "mit Salat und Sauce", price: "7,50 €" },
        { id: 5, name: "Döner Vegetarisch", description: "im Fladenbrot mit Salat und Sauce", price: "6,00 €" },
        { id: 6, name: "Dürüm Döner Vegetarisch", price: "7,00 €" },
        { id: 7, name: "Döner Box", description: "Normal", price: "7,50 €", extraInfo: "Groß 9,00 €" },
        { id: 8, name: "Dönerteller", description: "mit Pommes oder Reis, Salat und Sauce", price: "11,00 €" },
        { id: 9, name: "Dönerteller", description: "mit Salat und Sauce", price: "10,00 €" },
        { id: 10, name: "Big Döner teller", description: "mit Salat und Sauce", price: "13,00 €" },
        { id: 11, name: "Kinder Dönerteller", description: "mit Pommes, Salat und Sauce", price: "8,50 €" },
        { id: 12, name: "Kinder Dönerteller", description: "mit Salat und Sauce", price: "7,50 €" },
        { id: 13, name: "Portion Döner (groß)", price: "8,00 €" },
        { id: 14, name: "Extra Weißkraut", price: "0,50 €" }
      ]
    },
    {
      title: "HÄHNCHEN DÖNER",
      bgColor: "bg-amber-600",
      textColor: "text-white",
      items: [
        { id: 15, name: "Hähnchen Döner im Fladenbrot", description: "mit Salat und Sauce", price: "6,50 €" },
        { id: 16, name: "Hähnchen Döner Big", description: "im Fladenbrot mit mehr Fleisch, Salat und Sauce", price: "8,00 €" },
        { id: 17, name: "Hähnchen Kinder Döner", description: "im Fladenbrot mit Salat und Sauce", price: "5,50 €" },
        { id: 18, name: "Hähnchen Dürüm", description: "mit Salat und Sauce", price: "7,50 €" },
        { id: 19, name: "Hähnchen Döner Box", price: "7,50 €" },
        { id: 20, name: "Hähnchen Dönerteller", description: "mit Reis, Salat und Sauce", price: "11,00 €" },
        { id: 21, name: "Hähnchen Dönerteller", description: "mit Pommes, Salat und Sauce", price: "11,00 €" },
        { id: 22, name: "Hähnchen Kinder Dönerteller", description: "mit Pommes, Salat und Sauce", price: "8,50 €" },
        { id: 23, name: "Hähnchen Kinder Dönerteller", description: "mit Reis, Salat und Sauce", price: "8,50 €" }
      ]
    },
    {
      title: "TÜRKISCHE PIZZA",
      bgColor: "bg-pink-600",
      textColor: "text-white",
      items: [
        { id: 24, name: "Türkische Pizza", description: "einfach", price: "4,00 €" },
        { id: 25, name: "Türkische Pizza", description: "mit Salat und Sauce", price: "5,00 €" },
        { id: 26, name: "Türkische Pizza", description: "mit Döner, Salat und Sauce", price: "7,00 €" }
      ]
    },
    {
      title: "FALAFEL",
      bgColor: "bg-green-600",
      textColor: "text-white",
      items: [
        { id: 30, name: "Falafel im Brot", description: "mit Salat und Sauce", price: "6,50 €" },
        { id: 31, name: "Falafel Dürüm", description: "mit Salat und Sauce", price: "7,00 €" },
        { id: 32, name: "Falafel Teller", description: "mit Salat, Pommes, Salat und Sauce", price: "11,00 €" },
        { id: 33, name: "Falafel Box", price: "7,00 €" }
      ]
    },
    {
      title: "POMMES & BÖREK",
      bgColor: "bg-purple-600",
      textColor: "text-white",
      items: [
        { id: 27, name: "Portion Pommes", price: "3,50 €" },
        { id: 28, name: "Große Pommes", price: "4,50 €" },
        { id: 29, name: "Große Döner Pommes", description: "mit Sauce", price: "8,50 €" }
      ]
    },
    {
      title: "SALATE",
      bgColor: "bg-emerald-600",
      textColor: "text-white",
      items: [
        { id: 41, name: "Gemischter Salat", price: "6,00 €" },
        { id: 42, name: "Gemischter Salat", description: "mit Döner", price: "9,00 €" },
        { id: 43, name: "Extra Weißkraut", price: "0,50 €" }
      ]
    },
    {
      title: "SAUCEN",
      bgColor: "bg-orange-600",
      textColor: "text-white",
      items: [
        { id: 44, name: "Cocktailsauce", description: "50g", price: "0,50 €" },
        { id: 45, name: "Curry Sauce", description: "50g", price: "0,50 €" },
        { id: 46, name: "Knoblauch Sauce", description: "50g", price: "0,50 €" }
      ]
    }
  ];

  return (
    <div className="space-y-12">
      {menuCategories.map((category, index) => (
        <div key={index} className="rounded-xl overflow-hidden shadow-lg">
          <div className={`${category.bgColor} ${category.textColor} py-3 px-6`}>
            <h2 className="text-2xl font-bold">{category.title}</h2>
          </div>
          <div className="bg-white p-6">
            <div className="grid gap-4">
              {category.items.map((item) => (
                <div key={item.id} className="flex justify-between items-start border-b border-gray-100 pb-2">
                  <div>
                    <h3 className="font-semibold text-lg">{item.name}</h3>
                    {item.description && (
                      <p className="text-gray-600 text-sm">{item.description}</p>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-lg">{item.price}</span>
                    {item.extraInfo && (
                      <span className="text-gray-600 text-sm">{item.extraInfo}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      ))}
    </div>
  );
};

export default MenuSection;
