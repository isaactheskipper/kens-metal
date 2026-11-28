import { Route, Routes } from 'react-router-dom'
import { Layout } from './components/Layout'
import Home from './pages/Home'
import About from './pages/About'
import Products from './pages/Products'
import ProductDetail from './pages/ProductDetail'
import Services from './pages/Services'
import ServiceDetail from './pages/ServiceDetail'
import ServiceRequest from './pages/ServiceRequest'
import WeightCalculator from './pages/WeightCalculator'
import Contact from './pages/Contact'
import Quote from './pages/Quote'
import QuoteBuilder from './pages/QuoteBuilder'
import Catalogue from './pages/Catalogue'
import NotFound from './pages/NotFound'

const App = () => {
  return (
    <Routes>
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
