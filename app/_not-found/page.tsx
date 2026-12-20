export default function NotFound() {
  return (
    <main dir="rtl" className="min-h-screen bg-sand-50 text-ink-900 flex items-center justify-center p-4">
      <div className="text-center">
        <h1 className="text-4xl font-bold mb-4">404</h1>
        <p className="text-ink-500 mb-6">الصفحة غير موجودة</p>
        <a href="/" className="px-6 py-3 bg-brand-500 text-[#0b0d10] font-bold rounded-xl hover:bg-brand-600">
          العودة للرئيسية
        </a>
      </div>
    </main>
  );
}
