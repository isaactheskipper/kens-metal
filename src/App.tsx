import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout.tsx'
import Home from './pages/Home.tsx'
import About from './pages/About.tsx'
import Products from './pages/Products.tsx'
import ProductDetail from './pages/ProductDetail.tsx'
import Services from './pages/Services.tsx'
import ServiceDetail from './pages/ServiceDetail.tsx'
import ServiceRequest from './pages/ServiceRequest.tsx'
import WeightCalculator from './pages/WeightCalculator.tsx'
import Contact from './pages/Contact.tsx'
import Quote from './pages/Quote.tsx'
import QuoteBuilder from './pages/QuoteBuilder.tsx'
import Catalogue from './pages/Catalogue.tsx'
import NotFound from './pages/NotFound.tsx'
import { RequireAuth } from './dashboard/RequireAuth.tsx'
import { DashboardLayout } from './dashboard/components/DashboardLayout.tsx'
import Login from './dashboard/pages/Login.tsx'
import Overview from './dashboard/pages/Overview.tsx'
import Enquiries from './dashboard/pages/Enquiries.tsx'
import EnquiryDetail from './dashboard/pages/EnquiryDetail.tsx'
import FollowUps from './dashboard/pages/FollowUps.tsx'
import Settings from './dashboard/pages/Settings.tsx'
import DashboardNotFound from './dashboard/pages/DashboardNotFound.tsx'

const App = () => {
  return (
    <Routes>
      <Route path="dashboard/login" element={<Login />} />
      <Route path="dashboard" element={<RequireAuth><DashboardLayout /></RequireAuth>}>
        <Route index element={<Overview />} />
        <Route path="enquiries" element={<Enquiries />} />
        <Route path="enquiries/:reference" element={<EnquiryDetail />} />
        <Route path="follow-ups" element={<FollowUps />} />
        <Route path="settings" element={<Settings />} />
        <Route path="*" element={<DashboardNotFound />} />
      </Route>
      <Route element={<Layout />}>
        <Route index element={<Home />} />
        <Route path="about" element={<About />} />
        <Route path="products" element={<Products />} />
        <Route path="products/:slug" element={<ProductDetail />} />
        <Route path="services" element={<Services />} />
        <Route path="services/:slug" element={<ServiceDetail />} />
        <Route path="service-request" element={<ServiceRequest />} />
        <Route path="weight-calculator" element={<WeightCalculator />} />
        <Route path="contact" element={<Contact />} />
        <Route path="quote" element={<Quote />} />
        <Route path="quote-builder" element={<QuoteBuilder />} />
        <Route path="catalogue" element={<Catalogue />} />
        <Route path="*" element={<NotFound />} />
      </Route>
    </Routes>
  )
}

export default App
