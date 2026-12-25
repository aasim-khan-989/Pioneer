import { lazy, Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LanguageProvider } from '@/i18n';
import { en } from '@/i18n/en';
import { hi } from '@/i18n/hi';
import { mr } from '@/i18n/mr';
import { InquiryProvider } from '@/components/inquiry/InquiryProvider';
import { PublicLayout } from '@/components/layout/PublicLayout';
import { ScrollToTop } from '@/components/layout/ScrollToTop';
import { HomePage } from '@/features/home/HomePage';
import { ServicesPage } from '@/features/services/ServicesPage';
import { ServiceDetailPage } from '@/features/services/ServiceDetailPage';
import { WorkPage } from '@/features/work/WorkPage';
import { AboutPage } from '@/features/about/AboutPage';
import ContactPage from '@/features/contact/ContactPage';
import PrivacyPage from '@/features/pages/PrivacyPage';
import ImageCreditsPage from '@/features/pages/ImageCreditsPage';
import { NotFoundPage } from '@/features/pages/NotFoundPage';

const AdminApp = lazy(() => import('@/features/admin/AdminApp'));

const dictionaries = { en, hi, mr };

export function App() {
  return (
    <LanguageProvider dictionaries={dictionaries}>
      <BrowserRouter>
        <ScrollToTop />
        <InquiryProvider>
          <Routes>
            <Route element={<PublicLayout />}>
              <Route index element={<HomePage />} />
              <Route path="services" element={<ServicesPage />} />
              <Route path="services/:slug" element={<ServiceDetailPage />} />
              <Route path="work" element={<WorkPage />} />
              <Route path="about" element={<AboutPage />} />
              <Route path="contact" element={<ContactPage />} />
              <Route path="privacy" element={<PrivacyPage />} />
              <Route path="image-credits" element={<ImageCreditsPage />} />
              <Route path="*" element={<NotFoundPage />} />
            </Route>
            <Route
              path="admin/*"
              element={
                <Suspense fallback={null}>
                  <AdminApp />
                </Suspense>
              }
            />
          </Routes>
        </InquiryProvider>
      </BrowserRouter>
    </LanguageProvider>
  );
}
