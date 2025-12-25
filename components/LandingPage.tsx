
import React from 'react';

interface LandingPageProps {
  onLogin: () => void;
}

const LandingPage: React.FC<LandingPageProps> = ({ onLogin }) => {
  return (
    <div className="bg-[#FDFBF7] text-[#4A3728]">
      {/* Navigation */}
      <nav className="flex items-center justify-between px-8 py-6 max-w-7xl mx-auto">
        <div className="text-3xl font-bold tracking-tight">WorkNest</div>
        <div className="space-x-8 hidden md:flex items-center">
          <a href="#features" className="hover:text-amber-800 font-medium">Özellikler</a>
          <a href="#platforms" className="hover:text-amber-800 font-medium">Platformlar</a>
          <button 
            onClick={onLogin}
            className="bg-[#4A3728] text-white px-6 py-2 rounded-full hover:bg-[#634a36] transition-all"
          >
            Giriş Yap
          </button>
        </div>
      </nav>

      {/* Hero Section (Page 1) */}
      <header className="max-w-7xl mx-auto px-8 py-20 flex flex-col md:flex-row items-center gap-12">
        <div className="flex-1 space-y-6">
          <h1 className="text-5xl md:text-7xl font-bold leading-tight">WorkNest</h1>
          <h2 className="text-2xl md:text-3xl text-amber-900 font-semibold italic">
            Akıllı İş, Görev ve Not Yönetim Sistemi
          </h2>
          <p className="text-xl text-gray-600 max-w-md">
            Not defteri değil, kişisel üretkenlik asistanı.
          </p>
          <button 
            onClick={onLogin}
            className="bg-[#8B5E3C] text-white px-8 py-4 rounded-xl text-lg font-bold hover:shadow-lg transition-all"
          >
            Ücretsiz Başla
          </button>
        </div>
        <div className="flex-1">
          <img 
            src="https://picsum.photos/seed/worknest-hero/800/600" 
            alt="WorkNest Workspace" 
            className="rounded-3xl shadow-2xl border-4 border-white"
          />
        </div>
      </header>

      {/* New Era (Page 2) */}
      <section className="bg-amber-50 py-24">
        <div className="max-w-7xl mx-auto px-8 flex flex-col md:flex-row-reverse items-center gap-16">
          <div className="flex-1 space-y-6">
            <h2 className="text-4xl font-bold">Üretkenlikte Yeni Bir Dönem</h2>
            <p className="text-lg leading-relaxed text-gray-700">
              Kullanıcılar her gün birçok not alıyor, düzinelerce görev yönetiyor ve birden fazla projede çalışıyor. 
              Ancak bu bilgiler dağınık araçlarda kaybolup gidiyor.
            </p>
            <p className="text-lg font-semibold text-[#4A3728]">
              WorkNest, tüm bu unsurları tek bir akıllı ekosistemde birleştirerek gerçek üretkenlik sağlayan çözümdür.
            </p>
          </div>
          <div className="flex-1">
            <img src="https://picsum.photos/seed/productivity/800/600" className="rounded-2xl shadow-xl" alt="Productivity" />
          </div>
        </div>
      </section>

      {/* Features (Page 3) */}
      <section id="features" className="py-24 max-w-7xl mx-auto px-8">
        <h2 className="text-4xl font-bold text-center mb-16">Temel Özellikler</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
          {[
            { title: "Not Yönetimi", desc: "Düşüncelerinizi hızlıca kaydedin, etiketleyin ve düzenleyin", icon: "📓" },
            { title: "Görev Yönetimi", desc: "Yapılacakları takip edin, önceliklendirin ve tamamlayın", icon: "📋" },
            { title: "Proje Yönetimi", desc: "Büyük hedefleri organize edin ve ilerleyişi görselleştirin", icon: "📂" },
            { title: "Akıllı Dashboard", desc: "Üretkenlik verilerinizi analiz edin ve içgörüler kazanın", icon: "📊" },
            { title: "AI Asistan", desc: "Yapay zeka desteğiyle daha akıllı planlama yapın", icon: "🧠" }
          ].map((feat, i) => (
            <div key={i} className="bg-[#F5EFE7] p-8 rounded-2xl hover:translate-y-[-5px] transition-all cursor-default">
              <div className="text-4xl mb-4">{feat.icon}</div>
              <h3 className="text-xl font-bold mb-3">{feat.title}</h3>
              <p className="text-sm text-gray-600">{feat.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Platforms (Page 9) */}
      <section id="platforms" className="bg-[#4A3728] text-[#F5EFE7] py-24">
        <div className="max-w-7xl mx-auto px-8 text-center space-y-12">
          <h2 className="text-4xl font-bold">Her Platformda Yanınızda</h2>
          <p className="max-w-2xl mx-auto text-lg opacity-90">
            WorkNest, çalışma tarzınıza uyum sağlar. Masaüstünde, web tarayıcıda veya mobilde olun, tüm verileriniz gerçek zamanlı olarak senkronize olur.
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-8">
            <div className="space-y-4">
              <div className="text-3xl">🌐</div>
              <h3 className="text-2xl font-bold">Web Uygulaması</h3>
              <p className="opacity-80">Herhangi bir tarayıcıdan erişin, kurulum gerektirmez.</p>
            </div>
            <div className="space-y-4 border-x border-amber-900/30">
              <div className="text-3xl">📱</div>
              <h3 className="text-2xl font-bold">Mobil Uygulama</h3>
              <p className="opacity-80">iOS ve Android desteğiyle hareket halindeyken yönetin.</p>
            </div>
            <div className="space-y-4">
              <div className="text-3xl">💻</div>
              <h3 className="text-2xl font-bold">Masaüstü Uygulaması</h3>
              <p className="opacity-80">Windows, macOS ve Linux için güçlü performans.</p>
            </div>
          </div>
          <div className="mt-12 p-6 bg-white/5 rounded-xl inline-block">
            <p className="text-sm">
              <span className="font-bold">Çapraz Platform Senkronizasyon:</span> Bir cihazda yaptığınız değişiklikler anında yansır.
            </p>
          </div>
        </div>
      </section>

      {/* Footer CTA */}
      <footer className="py-20 text-center space-y-8">
        <h2 className="text-3xl font-bold">Üretkenliğinizi Dönüştürmeye Hazır Mısınız?</h2>
        <button 
          onClick={onLogin}
          className="bg-[#8B5E3C] text-white px-10 py-4 rounded-full text-xl font-bold hover:scale-105 transition-all shadow-xl"
        >
          Hemen Katıl
        </button>
        <div className="pt-12 text-gray-400 text-sm">© 2024 WorkNest Inc. Tüm hakları saklıdır.</div>
      </footer>
    </div>
  );
};

export default LandingPage;
