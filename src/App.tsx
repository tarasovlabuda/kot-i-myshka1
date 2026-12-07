import { useState, useEffect } from 'react';

const FORBIDDEN_WORDS = [
  'блять', 'бля', 'блят', 'сука', 'сук', 'хуй', 'хуе', 'хуя', 'хуйн',
  'пизд', 'ебат', 'еба', 'ёбан', 'еб', 'ёб', 'мудак', 'мудaк',
  'залупа', 'долбоёб', 'долбоеб', 'дебил', 'идиот', 'придурок',
  'fuck', 'shit', 'damn', 'ass', 'bitch', 'bastard', 'dick', 'piss',
  'cock', 'cunt', 'whore', 'slut', 'nigger', 'faggot',
];

function filterText(text: string): { clean: boolean; cleaned: string; found: string[] } {
  const lowerText = text.toLowerCase();
  const found: string[] = [];
  FORBIDDEN_WORDS.forEach(word => {
    if (lowerText.includes(word)) found.push(word);
  });
  if (found.length > 0) {
    let cleaned = text;
    found.forEach(word => {
      const regex = new RegExp(word, 'gi');
      cleaned = cleaned.replace(regex, '*'.repeat(word.length));
    });
    return { clean: false, cleaned, found };
  }
  return { clean: true, cleaned: text, found: [] };
}

interface Review {
  name: string; avatar: string; rating: number; text: string; tariff: string;
}

interface Order {
  id: string; name: string; phone: string; description: string; tariff: string; status: string; date: string;
}

interface ProductDetails {
  id: string;
  name: string;
  price: string;
  description: string;
  size: string;
  images: string[];
  colors: string[];
}

const BRAND = 'Кот и Мышка 🐭'; 
const PHONE = '+7 (921) 286-05-53';
const TELEGRAM = '@burmaldasov';

const ADMIN_PASSWORD = 'Abobus999'; 

const STATUSES = ['Принят', 'В печати', 'Покраска', 'Готов', 'Готов к выдаче'];

export default function App() {
  const [selectedTariff, setSelectedTariff] = useState<string | null>(null);
  const [isHryakOrder, setIsHryakOrder] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState({ name: '', phone: '', description: '' });
  
  const [lastOrderId, setLastOrderId] = useState<string | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  
  const [showTracking, setShowTracking] = useState(false);
  const [trackId, setTrackId] = useState('');
  const [trackedOrder, setTrackedOrder] = useState<Order | null>(null);
  const [showAdmin, setShowAdmin] = useState(false);
  const [isAdminLogged, setIsAdminLogged] = useState(false);
  const [adminPass, setAdminPass] = useState('');

  const [detailProduct, setDetailProduct] = useState<ProductDetails | null>(null);
  const [activeImage, setActiveImage] = useState<string>('');
  const [selectedColor, setSelectedColor] = useState<string>('');

  const defaultReviews: Review[] = [];
  const [reviews, setReviews] = useState<Review[]>(() => {
    const saved = localStorage.getItem('customReviews');
    return saved ? JSON.parse(saved) : defaultReviews;
  });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [reviewData, setReviewData] = useState({ name: '', text: '', rating: 5, tariff: 'Средняя' });
  const [reviewError, setReviewError] = useState('');
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [filterLog, setFilterLog] = useState<string[]>([]);

  useEffect(() => {
    const savedOrders = localStorage.getItem('orders');
    if (savedOrders) setOrders(JSON.parse(savedOrders));
  }, []);

  const saveOrders = (newOrders: Order[]) => {
    setOrders(newOrders);
    localStorage.setItem('orders', JSON.stringify(newOrders));
  };

  const tariffs = [
    { id: 'small', name: 'Маленькая', size: 'до 7 см (высота + длина + ширина)', price: '300 ₽', icon: '🎲', color: 'from-blue-500 to-cyan-500', features: ['Габариты до 7 см', 'Детализация средняя', 'Срок: 2-4 дня'] },
    { id: 'medium', name: 'Средняя', size: 'до 10 см (высота + длина + ширина)', price: '500 ₽', icon: '🎯', color: 'from-purple-500 to-pink-500', popular: false, features: ['Габариты до 10 см', 'Высокая детализация', 'Срок: 2-4 дня'] },
    { id: 'large', name: 'Большая', size: 'до 15 см (высота + длина + ширина)', price: 'от 600 ₽', icon: '🏆', color: 'from-orange-500 to-red-500', features: ['Габариты до 15 см', 'Максимальная детализация', 'Срок: 2-4 дня'] },
  ];

  const products: ProductDetails[] = [
    {
      id: 'hryak',
      name: 'Фигурка «Хряк»',
      price: '500 ₽',
      size: 'Средний (до 10 см)',
      description: 'Забавный и фактурный хряк. Отличный вариант в качестве сувенира или подарка! Выполнен из качественного пластика, покрашен акриловыми маркерами.',
      images: ['/hryak1.jpg', '/hryak2.jpg'],
      colors: ['Классический (желтый)', 'Розовый', 'Мятный'],
    },
    {
      id: 'balls',
      name: 'Шары «Твист»',
      price: '500 ₽',
      size: 'Средний (до 10 см)',
      description: 'Стильные интерьерные шары с закрученным узором. Отличный подарок или украшение для рабочего стола! Доступны в разных расцветках.',
      images: ['/ball-white.jpg', '/ball-rainbow.jpg'],
      colors: ['Белый', 'Радужный'],
    },
    {
      id: 'uno',
      name: 'Чехол «Карта UNO»',
      price: '300 ₽',
      size: 'Маленький (до 7 см)',
      description: 'Оригинальный чехол в виде карты реверс из UNO. Отлично подойдет для карточек, визиток или просто как стильный аксессуар.',
      images: ['/uno-reverse.jpg', '/uno-case.jpg'],
      colors: ['Раскрашенный', 'Белый (под покраску)'],
    },
    {
      id: 'frog',
      name: 'Лягушка-рыболов',
      price: '300 ₽',
      size: 'Маленький (до 7 см)',
      description: 'Милый держатель для чайных пакетиков в виде лягушки с удочкой. На удочку можно намотать ниточку пакетика, чтобы он не утонул в кружке!',
      images: ['/frog.jpg'],
      colors: ['Белый'],
    }
  ];

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const orderId = `KM-${Math.floor(1000 + Math.random() * 9000)}`;
    const newOrder: Order = {
      id: orderId,
      name: formData.name,
      phone: formData.phone,
      description: formData.description,
      tariff: detailProduct ? `${detailProduct.name} (${selectedColor})` : isHryakOrder ? 'Хряк' : tariffs.find(t => t.id === selectedTariff)?.name || 'Не указан',
      status: 'Принят',
      date: new Date().toLocaleString('ru-RU'),
    };

    const updatedOrders = [newOrder, ...orders];
    saveOrders(updatedOrders);
    setLastOrderId(orderId);
  };

  const handleOrder = (tariffId: string) => {
    setSelectedTariff(tariffId);
    setIsHryakOrder(tariffId === 'hryak');
    setShowForm(true);
  };

  const openDetails = (product: ProductDetails) => {
    setDetailProduct(product);
    setActiveImage(product.images[0]);
    setSelectedColor(product.colors[0]);
  };

  const handleReviewSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setReviewError('');
    const nameCheck = filterText(reviewData.name);
    if (!nameCheck.clean) {
      setReviewError(`Имя содержит запрещённые слова: ${nameCheck.found.join(', ')}`);
      return;
    }
    const textCheck = filterText(reviewData.text);
    if (!textCheck.clean) {
      setReviewError(`Отзыв содержит запрещённые слова: ${textCheck.found.join(', ')}.`);
      return;
    }
    if (reviewData.text.length < 10) {
      setReviewError('Отзыв слишком короткий. Минимум 10 символов.');
      return;
    }
    const avatars = ['😊', '🤗', '😎', '🥳', '🤩', '😃', '🙂', '👤'];
    const randomAvatar = avatars[Math.floor(Math.random() * avatars.length)];
    const newReview: Review = { name: reviewData.name, avatar: randomAvatar, rating: reviewData.rating, text: reviewData.text, tariff: reviewData.tariff };
    const updatedReviews = [...reviews, newReview];
    setReviews(updatedReviews);
    localStorage.setItem('customReviews', JSON.stringify(updatedReviews));
    setReviewSuccess(true);
    setFilterLog(prev => [...prev, `✅ Отзыв от "${reviewData.name}" успешно опубликован`]);
    setTimeout(() => {
      setReviewSuccess(false);
      setShowReviewForm(false);
      setReviewData({ name: '', text: '', rating: 5, tariff: 'Средняя' });
    }, 2500);
  };

  const handleTrack = (e: React.FormEvent) => {
    e.preventDefault();
    const found = orders.find(o => o.id.toLowerCase() === trackId.trim().toLowerCase());
    setTrackedOrder(found || null);
  };

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPass === ADMIN_PASSWORD) {
      setIsAdminLogged(true);
      setAdminPass('');
    } else {
      alert('Неверный пароль!');
    }
  };

  const changeStatus = (orderId: string, newStatus: string) => {
    const updated = orders.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
    saveOrders(updated);
    if (trackedOrder && trackedOrder.id === orderId) {
      setTrackedOrder({ ...trackedOrder, status: newStatus });
    }
  };

  const deleteOrder = (orderId: string) => {
    if (window.confirm('Вы уверены, что хотите удалить этот заказ?')) {
      const updated = orders.filter(o => o.id !== orderId);
      saveOrders(updated);
      if (trackedOrder && trackedOrder.id === orderId) {
        setTrackedOrder(null);
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-900 via-gray-800 to-gray-900 text-white">
      {/* Header */}
      <header className="fixed top-0 left-0 right-0 z-50 bg-gray-900/80 backdrop-blur-md border-b border-gray-700/50">
        <div className="max-w-7xl mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-3xl">🐱</span>
            <span className="text-xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">
              {BRAND}
            </span>
          </div>
          <nav className="hidden md:flex items-center gap-6">
            <a href="#tariffs" className="text-gray-300 hover:text-white transition-colors">Тарифы</a>
            <a href="#assortment" className="text-gray-300 hover:text-white transition-colors">Ассортимент</a>
            <a href="#reviews" className="text-gray-300 hover:text-white transition-colors">Отзывы</a>
            <a href="#info" className="text-gray-300 hover:text-white transition-colors">Инфо</a>
          </nav>
          <div className="flex items-center gap-4">
            <button 
              onClick={() => { setShowTracking(true); setTrackedOrder(null); }}
              className="text-gray-300 hover:text-white transition-colors text-sm hidden sm:block"
            >
              📦 Мой заказ
            </button>
            <button
              onClick={() => setShowForm(true)}
              className="px-4 py-2 bg-gradient-to-r from-purple-500 to-pink-500 rounded-lg font-medium hover:opacity-90 transition-opacity"
            >
              Заказать
            </button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4">
        <div className="max-w-7xl mx-auto text-center">
          <div className="mb-6 inline-block px-4 py-2 bg-purple-500/10 border border-purple-500/20 rounded-full">
            <span className="text-purple-300 text-sm font-medium">✨ Индивидуальное изготовление</span>
          </div>
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight">
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">3D фигурки</span><br />
            <span className="text-white">на заказ</span>
          </h1>
          <p className="text-xl md:text-2xl text-gray-400 max-w-2xl mx-auto mb-10">
            Создаём уникальные фигурки по вашему дизайну. Любой персонаж, любая идея — воплотим в реальность!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <a href="#tariffs" className="px-8 py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold text-lg hover:opacity-90 shadow-lg shadow-purple-500/25">Выбрать тариф</a>
            <a href="#assortment" className="px-8 py-4 bg-gray-700/50 border border-gray-600 rounded-xl font-bold text-lg hover:bg-gray-700 transition-colors">Ассортимент</a>
          </div>
          <div className="mt-16 max-w-md mx-auto">
            <div className="relative bg-gray-800/50 border border-purple-500/20 rounded-2xl p-8 overflow-hidden">
              <div className="relative flex items-center justify-center gap-5">
                <div className="text-5xl">⚡</div>
                <div className="text-left">
                  <div className="flex items-baseline gap-2">
                    <span className="text-5xl md:text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-orange-400 bg-clip-text text-transparent">2-4</span>
                    <span className="text-xl md:text-2xl text-gray-300 font-medium">дня</span>
                  </div>
                  <p className="text-gray-400 text-sm mt-1">Быстрое изготовление вашего заказа</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Tariffs Section */}
      <section id="tariffs" className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent">Тарифы</span>
            </h2>
            <p className="text-gray-400 text-lg max-w-xl mx-auto">Выберите подходящий размер фигурки. Цена зависит от габаритов готового изделия.</p>
          </div>
          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {tariffs.map((tariff) => (
              <div key={tariff.id} className={`relative rounded-2xl p-8 transition-transform hover:scale-105 ${tariff.popular ? 'bg-gradient-to-b from-purple-900/50 to-gray-800/50 border-2 border-purple-500/50' : 'bg-gray-800/50 border border-gray-700/50'}`}>
                {tariff.popular && <div className="absolute -top-4 left-1/2 -translate-x-1/2 px-4 py-1 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full text-sm font-bold">Популярный</div>}
                <div className="text-center mb-6">
                  <span className="text-5xl mb-4 block">{tariff.icon}</span>
                  <h3 className="text-2xl font-bold mb-2">{tariff.name}</h3>
                  <p className="text-gray-400 text-sm">{tariff.size}</p>
                </div>
                <div className="text-center mb-6">
                  <span className={`text-5xl font-bold bg-gradient-to-r ${tariff.color} bg-clip-text text-transparent`}>{tariff.price}</span>
                </div>
                <ul className="space-y-3 mb-8">
                  {tariff.features.map((feature, i) => (
                    <li key={i} className="flex items-center gap-3 text-gray-300"><span className="text-green-400">✓</span>{feature}</li>
                  ))}
                </ul>
                <button onClick={() => handleOrder(tariff.id)} className={`w-full py-3 rounded-xl font-bold transition-all ${tariff.popular ? 'bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90' : 'bg-gray-700 hover:bg-gray-600'}`}>Заказать</button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Assortment Section */}
      <section id="assortment" className="py-20 px-4 bg-gray-800/30 border-t border-gray-700/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent">Если не знаете, что заказать:</span>
            </h2>
          </div>

          {/* Сетка для больших товаров (Хряк и Шары) */}
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto mb-8">
            {/* ТОВАР 1: ХРЯК */}
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-8 flex flex-col items-center gap-6">
              <div className="flex gap-4 w-full justify-center">
                <img src="/hryak1.jpg" alt="Хряк спереди" className="w-1/2 rounded-xl object-cover shadow-lg" />
                <img src="/hryak2.jpg" alt="Хряк сбоку" className="w-1/2 rounded-xl object-cover shadow-lg" />
              </div>
              <div className="text-center w-full">
                <h3 className="text-3xl font-bold text-white mb-2">Хряк</h3>
                <span className="inline-block px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm font-medium mb-4">Размер: Средний</span>
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-6">500 ₽</div>
                <div className="flex gap-3 justify-center">
                  <button onClick={() => openDetails(products.find(p => p.id === 'hryak')!)} className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-bold transition-colors">Подробнее</button>
                  <button onClick={() => handleOrder('hryak')} className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold hover:opacity-90 shadow-lg shadow-purple-500/25">Заказать</button>
                </div>
              </div>
            </div>

            {/* ТОВАР 2: ШАРЫ ТВИСТ */}
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-8 flex flex-col items-center gap-6">
              <div className="flex gap-4 w-full justify-center">
                <img src="/ball-white.jpg" alt="Белый шар" className="w-1/2 aspect-square rounded-xl object-cover shadow-lg" />
                <img src="/ball-rainbow.jpg" alt="Радужный шар" className="w-1/2 aspect-square rounded-xl object-cover shadow-lg" />
              </div>
              <div className="text-center w-full">
                <h3 className="text-3xl font-bold text-white mb-2">Шары «Твист»</h3>
                <span className="inline-block px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm font-medium mb-4">Размер: Средний</span>
                <div className="text-3xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-6">500 ₽</div>
                <div className="flex gap-3 justify-center">
                  <button onClick={() => openDetails(products.find(p => p.id === 'balls')!)} className="px-6 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-bold transition-colors">Подробнее</button>
                  <button onClick={() => handleOrder('balls')} className="px-6 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold hover:opacity-90 shadow-lg shadow-purple-500/25">Заказать</button>
                </div>
              </div>
            </div>
          </div>

          {/* Сетка для маленьких товаров (Карта UNO и Лягушка) */}
          <div className="grid md:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {/* ТОВАР 3: КАРТА UNO */}
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-8 flex flex-col items-center gap-6">
              <div className="flex gap-4 w-full justify-center">
                <img src="/uno-reverse.jpg" alt="Карта UNO раскрашенная" className="w-1/2 rounded-xl object-cover shadow-lg" />
                <img src="/uno-case.jpg" alt="Карта UNO белая" className="w-1/2 rounded-xl object-cover shadow-lg" />
              </div>
              <div className="text-center w-full">
                <h3 className="text-2xl font-bold text-white mb-2">Чехол «Карта UNO»</h3>
                <span className="inline-block px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm font-medium mb-4">Размер: Маленький</span>
                <div className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-6">300 ₽</div>
                <div className="flex gap-3 justify-center">
                  <button onClick={() => openDetails(products.find(p => p.id === 'uno')!)} className="px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-bold transition-colors text-sm">Подробнее</button>
                  <button onClick={() => handleOrder('uno')} className="px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold hover:opacity-90 shadow-lg shadow-purple-500/25 text-sm">Заказать</button>
                </div>
              </div>
            </div>

            {/* ТОВАР 4: ЛЯГУШКА */}
            <div className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-8 flex flex-col items-center gap-6">
              <div className="flex w-full justify-center">
                <img src="/frog.jpg" alt="Лягушка с удочкой" className="w-full rounded-xl object-cover shadow-lg" />
              </div>
              <div className="text-center w-full">
                <h3 className="text-2xl font-bold text-white mb-2">Лягушка-рыболов</h3>
                <span className="inline-block px-3 py-1 bg-purple-500/20 text-purple-300 rounded-full text-sm font-medium mb-4">Размер: Маленький</span>
                <div className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-6">300 ₽</div>
                <div className="flex gap-3 justify-center">
                  <button onClick={() => openDetails(products.find(p => p.id === 'frog')!)} className="px-4 py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-bold transition-colors text-sm">Подробнее</button>
                  <button onClick={() => handleOrder('frog')} className="px-4 py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold hover:opacity-90 shadow-lg shadow-purple-500/25 text-sm">Заказать</button>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* How it works */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto text-center mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-4">
            <span className="bg-gradient-to-r from-cyan-400 to-blue-400 bg-clip-text text-transparent">Как это работает</span>
          </h2>
        </div>
        <div className="grid md:grid-cols-4 gap-8 max-w-5xl mx-auto">
          {[
            { step: '01', icon: '💬', title: 'Обсуждаем', desc: 'Вы описываете идею, мы уточняем детали' },
            { step: '02', icon: '🖥️', title: 'Моделируем', desc: 'Создаём 3D-модель по вашему заказу' },
            { step: '03', icon: '🖨️', title: 'Печатаем', desc: 'Печатаем фигурку на 3D-принтере' },
            { step: '04', icon: '🎨', title: 'Красим', desc: 'Аккуратно раскрашиваем и упаковываем' },
          ].map((item, i) => (
            <div key={i} className="text-center">
              <div className="text-4xl mb-4">{item.icon}</div>
              <div className="text-sm text-purple-400 font-bold mb-2">{item.step}</div>
              <h3 className="text-xl font-bold mb-2">{item.title}</h3>
              <p className="text-gray-400 text-sm">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Reviews Section */}
      <section id="reviews" className="py-20 px-4 bg-gray-800/30 border-t border-gray-700/30">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-5xl font-bold mb-4">
              <span className="bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent">Отзывы клиентов</span>
            </h2>
          </div>
          {reviews.length === 0 ? (
            <div className="max-w-2xl mx-auto bg-gray-800/50 border border-gray-700/50 rounded-2xl p-12 text-center">
              <span className="text-6xl block mb-4">🐭</span>
              <p className="text-xl text-gray-300 font-medium mb-2">Здесь пока пусто.</p>
              <p className="text-gray-400">Если вы заказывали у нас фигурку — напишите отзыв, и он появится здесь.</p>
            </div>
          ) : (
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {reviews.map((review, i) => (
                <div key={i} className="bg-gray-800/50 border border-gray-700/50 rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <span className="text-3xl">{review.avatar}</span>
                    <div>
                      <h4 className="font-bold text-white">{review.name}</h4>
                      <span className="text-xs text-purple-400">Тариф: {review.tariff}</span>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-3">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <span key={j} className={j < review.rating ? 'text-yellow-400' : 'text-gray-600'}>★</span>
                    ))}
                  </div>
                  <p className="text-gray-300 text-sm leading-relaxed">{review.text}</p>
                </div>
              ))}
            </div>
          )}
          <div className="text-center mt-12">
            <button onClick={() => setShowReviewForm(true)} className="px-8 py-4 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl font-bold text-lg hover:opacity-90 shadow-lg shadow-orange-500/25">✍️ Написать отзыв</button>
          </div>

          {showReviewForm && (
            <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
              <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 w-full max-w-md relative max-h-[90vh] overflow-y-auto">
                <button onClick={() => setShowReviewForm(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl">×</button>
                {reviewSuccess ? (
                  <div className="text-center py-8">
                    <span className="text-6xl block mb-4">🎉</span>
                    <h3 className="text-2xl font-bold mb-2">Спасибо за отзыв!</h3>
                  </div>
                ) : (
                  <>
                    <h3 className="text-2xl font-bold mb-2">Написать отзыв</h3>
                    {reviewError && <div className="mb-4 p-3 bg-red-500/10 text-red-400 text-sm rounded-xl">⚠️ {reviewError}</div>}
                    <form onSubmit={handleReviewSubmit} className="space-y-4">
                      <input type="text" required placeholder="Ваше имя" value={reviewData.name} onChange={e => setReviewData({...reviewData, name: e.target.value})} className="w-full px-4 py-3 bg-gray-700 rounded-xl text-white outline-none focus:border-purple-500 border border-gray-600" />
                      <select value={reviewData.tariff} onChange={e => setReviewData({...reviewData, tariff: e.target.value})} className="w-full px-4 py-3 bg-gray-700 rounded-xl text-white outline-none border border-gray-600">
                        <option value="Маленькая">Маленькая (до 7 см)</option>
                        <option value="Средняя">Средняя (до 10 см)</option>
                        <option value="Большая">Большая (до 15 см)</option>
                      </select>
                      <textarea required placeholder="Ваш отзыв..." value={reviewData.text} onChange={e => setReviewData({...reviewData, text: e.target.value})} className="w-full px-4 py-3 bg-gray-700 rounded-xl text-white outline-none resize-none border border-gray-600" rows={4} />
                      <button type="submit" className="w-full py-3 bg-gradient-to-r from-yellow-500 to-orange-500 rounded-xl font-bold">Опубликовать</button>
                    </form>
                  </>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Info Section */}
      <section id="info" className="py-16 px-4 border-t border-gray-700/30">
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700/50">
            <h3 className="text-xl font-bold mb-2">🖨️ 3D Печать</h3>
            <p className="text-gray-400 text-sm">Высокое качество поверхности и точная передача деталей.</p>
          </div>
          <div className="bg-gray-800/50 p-6 rounded-2xl border border-gray-700/50">
            <h3 className="text-xl font-bold mb-2">🎨 Покраска</h3>
            <p className="text-gray-400 text-sm">Акриловые маркеры дают яркие, стойкие цвета.</p>
          </div>
        </div>
      </section>

      {/* ==================== ДЕТАЛЬНЫЙ ПРОСМОТР ТОВАРА ==================== */}
      {detailProduct && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl w-full max-w-4xl relative max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setDetailProduct(null)} 
              className="absolute top-4 right-4 z-10 text-gray-400 hover:text-white bg-gray-900/50 rounded-full w-10 h-10 flex items-center justify-center text-2xl"
            >
              ×
            </button>
            
            <div className="flex flex-col md:flex-row">
              {/* Галерея фото */}
              <div className="md:w-1/2 bg-gray-900/50 p-4 flex flex-col gap-4">
                <div className="relative w-full aspect-square rounded-xl overflow-hidden group cursor-zoom-in">
                  <img 
                    src={activeImage} 
                    alt={detailProduct.name} 
                    className="w-full h-full object-contain transition-transform duration-500 group-hover:scale-150"
                  />
                  <div className="absolute bottom-2 right-2 bg-black/50 text-white text-xs px-2 py-1 rounded">Наведите для увеличения</div>
                </div>
                {/* Миниатюры */}
                <div className="flex gap-2 overflow-x-auto">
                  {detailProduct.images.map((img, i) => (
                    <button 
                      key={i} 
                      onClick={() => setActiveImage(img)}
                      className={`w-20 h-20 rounded-lg overflow-hidden border-2 flex-shrink-0 ${activeImage === img ? 'border-purple-500' : 'border-transparent opacity-70 hover:opacity-100'}`}
                    >
                      <img src={img} alt={`Фото ${i+1}`} className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Информация и покупка */}
              <div className="md:w-1/2 p-8 flex flex-col">
                <h2 className="text-3xl font-bold text-white mb-2">{detailProduct.name}</h2>
                <div className="text-sm text-gray-400 mb-6">Размер: {detailProduct.size}</div>
                <div className="text-4xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-6">
                  {detailProduct.price}
                </div>
                
                <div className="mb-6">
                  <h4 className="font-bold text-gray-300 mb-3">Выберите цвет:</h4>
                  <div className="flex flex-wrap gap-2">
                    {detailProduct.colors.map(color => (
                      <button
                        key={color}
                        onClick={() => setSelectedColor(color)}
                        className={`px-4 py-2 rounded-xl text-sm border transition-colors ${selectedColor === color ? 'bg-purple-500 border-purple-500 text-white' : 'bg-gray-700 border-gray-600 text-gray-300 hover:border-purple-500'}`}
                      >
                        {color}
                      </button>
                    ))}
                  </div>
                </div>

                <p className="text-gray-300 leading-relaxed mb-8 flex-grow">
                  {detailProduct.description}
                </p>

                <button
                  onClick={() => {
                    const tariffId = detailProduct.id;
                    setSelectedTariff(tariffId);
                    setShowForm(true);
                    setDetailProduct(null);
                  }}
                  className="w-full py-4 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold text-lg hover:opacity-90 transition-opacity shadow-lg shadow-purple-500/25"
                >
                  Заказать {selectedColor}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ==================== ОКНО ЗАКАЗА ==================== */}
      {showForm && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 w-full max-w-md relative">
            <button onClick={() => { setShowForm(false); setLastOrderId(null); }} className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl">×</button>
            
            {lastOrderId ? (
              <div className="text-center py-6">
                <span className="text-6xl block mb-4">🎉</span>
                <h3 className="text-2xl font-bold mb-2">Заказ принят!</h3>
                <p className="text-gray-300 mb-4">Ваш номер заказа: <strong className="text-purple-400 text-xl">{lastOrderId}</strong></p>
                <p className="text-gray-400 mb-6 text-sm">Сохраните этот номер, чтобы отслеживать статус в разделе «Мой заказ».</p>
                <div className="p-4 bg-purple-500/10 border border-purple-500/30 rounded-xl text-sm text-gray-300 mb-6">
                  💸 Оплату вы сможете произвести переводом нашему менеджеру в Telegram.
                </div>
                <button onClick={() => { setShowForm(false); setLastOrderId(null); setShowTracking(true); setTrackId(lastOrderId); }} className="text-purple-400 hover:text-white underline text-sm">Перейти к отслеживанию</button>
              </div>
            ) : (
              <>
                <h3 className="text-2xl font-bold mb-2">Оформить заказ</h3>
                {isHryakOrder ? <p className="text-purple-400 mb-6">Фигурка: Хряк (Средняя) — 500 ₽</p> : detailProduct ? <p className="text-purple-400 mb-6">Товар: {detailProduct.name} ({selectedColor}) — {detailProduct.price}</p> : selectedTariff ? <p className="text-purple-400 mb-6">Тариф: {tariffs.find(t => t.id === selectedTariff)?.name} — {tariffs.find(t => t.id === selectedTariff)?.price}</p> : null}
                <form onSubmit={handleSubmit} className="space-y-4">
                  <input type="text" required placeholder="Ваше имя" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white outline-none focus:border-purple-500" />
                  <input type="tel" required placeholder="Телефон" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white outline-none focus:border-purple-500" />
                  <textarea required placeholder={isHryakOrder ? "Добавьте деталей к вашему хряку..." : "Опишите фигурку..."} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white outline-none resize-none focus:border-purple-500" rows={3} />
                  <button type="submit" className="w-full py-3 bg-gradient-to-r from-purple-500 to-pink-500 rounded-xl font-bold text-lg hover:opacity-90">Отправить заявку</button>
                </form>
              </>
            )}
          </div>
        </div>
      )}

      {/* ==================== ОКНО ОТСЛЕЖИВАНИЯ (ДЛЯ КЛИЕНТА) ==================== */}
      {showTracking && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
          <div className="bg-gray-800 border border-gray-700 rounded-2xl p-8 w-full max-w-md relative">
            <button onClick={() => setShowTracking(false)} className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl">×</button>
            <h3 className="text-2xl font-bold mb-4 text-center">📦 Мой заказ</h3>
            
            <form onSubmit={handleTrack} className="flex gap-2 mb-6">
              <input 
                type="text" 
                placeholder="Номер (например KM-1234)" 
                value={trackId}
                onChange={e => setTrackId(e.target.value)}
                className="flex-1 px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white outline-none focus:border-purple-500"
              />
              <button type="submit" className="px-4 py-3 bg-purple-600 rounded-xl font-bold">Найти</button>
            </form>

            {trackedOrder ? (
              <div className="bg-gray-900/50 p-6 rounded-xl border border-gray-700">
                <p className="text-sm text-gray-400 mb-1">Заказ: <strong>{trackedOrder.id}</strong></p>
                <p className="text-lg font-bold mb-4">{trackedOrder.tariff}</p>
                
                <div className="space-y-4 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px before:h-full before:w-0.5 before:bg-gray-600">
                  {STATUSES.map((status, idx) => {
                    const currentIdx = STATUSES.indexOf(trackedOrder.status);
                    const isCompleted = idx <= currentIdx;
                    return (
                      <div key={status} className="relative flex items-center gap-4">
                        <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center bg-gray-900 ${isCompleted ? 'border-green-500 text-green-500' : 'border-gray-600 text-transparent'}`}>
                          ✓
                        </div>
                        <span className={isCompleted ? 'text-white' : 'text-gray-500'}>{status}</span>
                      </div>
                    );
                  })}
                </div>

                {trackedOrder.status === 'Готов к выдаче' && (
                  <div className="mt-6 p-4 bg-green-500/10 border border-green-500/30 rounded-xl text-sm text-green-300">
                    📍 Вы можете забрать ваш заказ по адресу: <br />
                    <strong className="text-white mt-1 block">ул. Душенова, дом 93, квартира 33</strong>
                  </div>
                )}
              </div>
            ) : (
              trackId && <p className="text-center text-red-400">Заказ не найден. Проверьте номер.</p>
            )}
          </div>
        </div>
      )}

      {/* ==================== АДМИН-ПАНЕЛЬ ==================== */}
      {showAdmin && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className="bg-gray-800 border border-purple-500/30 rounded-2xl p-8 w-full max-w-2xl relative max-h-[90vh] overflow-y-auto">
            <button onClick={() => { setShowAdmin(false); setIsAdminLogged(false); }} className="absolute top-4 right-4 text-gray-400 hover:text-white text-2xl">×</button>
            <h3 className="text-2xl font-bold mb-6 text-center text-purple-400">🔐 Панель управления</h3>

            {!isAdminLogged ? (
              <form onSubmit={handleAdminLogin} className="max-w-xs mx-auto space-y-4">
                <p className="text-center text-gray-400 text-sm mb-4">Введите пароль для доступа</p>
                <input 
                  type="password" 
                  value={adminPass}
                  onChange={e => setAdminPass(e.target.value)}
                  className="w-full px-4 py-3 bg-gray-700 border border-gray-600 rounded-xl text-white outline-none text-center tracking-widest"
                  placeholder="****"
                />
                <button type="submit" className="w-full py-3 bg-gray-700 hover:bg-gray-600 rounded-xl font-bold transition-colors">Войти</button>
              </form>
            ) : (
              <div>
                <p className="text-green-400 text-sm mb-4">✅ Вы вошли как администратор</p>
                {orders.length === 0 ? (
                  <p className="text-gray-400 text-center py-8">Заказов пока нет.</p>
                ) : (
                  <div className="space-y-4">
                    {orders.map(order => (
                      <div key={order.id} className="bg-gray-900/50 p-4 rounded-xl border border-gray-700 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div>
                          <p className="font-bold text-white">{order.id} <span className="text-sm font-normal text-gray-400">({order.date})</span></p>
                          <p className="text-sm text-gray-300 mt-1">Имя: {order.name} | Тел: {order.phone}</p>
                          <p className="text-sm text-gray-400 truncate max-w-xs">Товар: {order.tariff}</p>
                        </div>
                        <div className="flex items-center gap-2">
                          <select 
                            value={order.status}
                            onChange={(e) => changeStatus(order.id, e.target.value)}
                            className={`px-3 py-2 rounded-lg text-sm font-bold bg-gray-700 border border-gray-600 outline-none ${
                              order.status === 'Готов к выдаче' ? 'text-green-400' : 'text-white'
                            }`}
                          >
                            {STATUSES.map(s => <option key={s} value={s}>{s}</option>)}
                          </select>
                          <button 
                            onClick={() => deleteOrder(order.id)}
                            className="p-2 text-red-400 hover:text-red-300 hover:bg-red-500/20 rounded-lg transition-colors"
                            title="Удалить заказ"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Footer */}
      <footer id="order" className="py-12 px-4 border-t border-gray-700/50">
        <div className="max-w-7xl mx-auto">
          <div className="grid md:grid-cols-2 gap-8 mb-8">
            <div>
              <div className="flex items-center gap-2 mb-4">
                <span className="text-3xl">🐱</span>
                <span className="text-xl font-bold">{BRAND}</span>
              </div>
              <p className="text-gray-400 text-sm">Создаём уникальные 3D фигурки на заказ.</p>
            </div>
            <div>
              <h4 className="font-bold mb-4">Контакты</h4>
              <div className="space-y-2 text-gray-400 text-sm">
                <p>📞 {PHONE}</p>
                <p>✈️ Telegram: <a href={`https://t.me/${TELEGRAM.replace('@', '')}`} target="_blank" className="text-purple-400">{TELEGRAM}</a></p>
                <p className="pt-2 text-xs text-gray-500">💸 Оплата производится переводом в Telegram после согласования заказа.</p>
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-700/50 pt-8 flex flex-col md:flex-row items-center justify-between text-gray-500 text-sm">
            <div>© 2026 {BRAND}. Все права защищены.</div>
            
            <button 
              onClick={() => setShowAdmin(true)}
              className="mt-4 md:mt-0 text-gray-600 hover:text-gray-300 transition-colors text-lg opacity-50 hover:opacity-100"
              title="Вход для сотрудников"
            >
              🔒
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}