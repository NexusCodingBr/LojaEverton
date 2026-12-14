import { Navigate, Route, Routes } from 'react-router-dom';
import { Toaster } from '@/components/ui';
import { StoreLayout } from '@/layouts/StoreLayout';
import { AdminLayout } from '@/layouts/AdminLayout';
import Landing from '@/pages/Landing';
import Home from '@/pages/store/Home';
import Catalog from '@/pages/store/Catalog';
import ProductDetail from '@/pages/store/ProductDetail';
import Cart from '@/pages/store/Cart';
import Checkout from '@/pages/store/Checkout';
import OrderConfirmed from '@/pages/store/OrderConfirmed';
import { Login, Register, Recover } from '@/pages/store/Auth';
import { TrackOrder, Favorites, Institutional } from '@/pages/store/Misc';
import { AccountLayout, AccountOverview, AccountOrders, AccountOrderDetail, AccountAddresses, AccountFavorites, AccountProfile } from '@/pages/account/Account';
import Dashboard from '@/pages/admin/Dashboard';
import Products from '@/pages/admin/Products';
import Categories from '@/pages/admin/Categories';
import Inventory from '@/pages/admin/Inventory';
import Orders, { OrderDetail } from '@/pages/admin/Orders';
import Customers, { CustomerDetail } from '@/pages/admin/Customers';
import Finance from '@/pages/admin/Finance';
import Reports from '@/pages/admin/Reports';
import Marketing from '@/pages/admin/Marketing';
import Ads from '@/pages/admin/Ads';
import Seo from '@/pages/admin/Seo';
import Coupons from '@/pages/admin/Coupons';
import Reviews from '@/pages/admin/Reviews';
import Suppliers from '@/pages/admin/Suppliers';
import Shipping from '@/pages/admin/Shipping';
import Payments from '@/pages/admin/Payments';
import Users from '@/pages/admin/Users';
import Settings from '@/pages/admin/Settings';
import Pos from '@/pages/admin/Pos';
import Cash from '@/pages/admin/Cash';

export default function App() {
  return (
    <>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/loja/checkout" element={<Checkout />} />
        <Route path="/loja" element={<StoreLayout />}>
          <Route index element={<Home />} />
          <Route path="categoria/:slug" element={<Catalog mode="category" />} />
          <Route path="ofertas" element={<Catalog mode="offers" />} />
          <Route path="novidades" element={<Catalog mode="new" />} />
          <Route path="busca" element={<Catalog mode="search" />} />
          <Route path="produto/:slug" element={<ProductDetail />} />
          <Route path="carrinho" element={<Cart />} />
          <Route path="pedido-confirmado/:id" element={<OrderConfirmed />} />
          <Route path="entrar" element={<Login />} />
          <Route path="cadastro" element={<Register />} />
          <Route path="recuperar-senha" element={<Recover />} />
          <Route path="rastreio" element={<TrackOrder />} />
          <Route path="favoritos" element={<Favorites />} />
          <Route path="institucional/:page" element={<Institutional />} />
          <Route path="conta" element={<AccountLayout />}>
            <Route index element={<AccountOverview />} />
            <Route path="pedidos" element={<AccountOrders />} />
            <Route path="pedidos/:id" element={<AccountOrderDetail />} />
            <Route path="enderecos" element={<AccountAddresses />} />
            <Route path="favoritos" element={<AccountFavorites />} />
            <Route path="perfil" element={<AccountProfile />} />
          </Route>
          <Route path="*" element={<Navigate to="/loja" replace />} />
        </Route>
        <Route path="/admin/pdv" element={<Pos />} />
        <Route path="/admin" element={<AdminLayout />}>
          <Route index element={<Dashboard />} />
          <Route path="produtos" element={<Products />} />
          <Route path="categorias" element={<Categories />} />
          <Route path="estoque" element={<Inventory />} />
          <Route path="pedidos" element={<Orders />} />
          <Route path="pedidos/:id" element={<OrderDetail />} />
          <Route path="clientes" element={<Customers />} />
          <Route path="clientes/:id" element={<CustomerDetail />} />
          <Route path="financeiro" element={<Finance />} />
          <Route path="relatorios" element={<Reports />} />
          <Route path="marketing" element={<Marketing />} />
          <Route path="anuncios" element={<Ads />} />
          <Route path="seo" element={<Seo />} />
          <Route path="cupons" element={<Coupons />} />
          <Route path="avaliacoes" element={<Reviews />} />
          <Route path="fornecedores" element={<Suppliers />} />
          <Route path="frete" element={<Shipping />} />
          <Route path="pagamentos" element={<Payments />} />
          <Route path="usuarios" element={<Users />} />
          <Route path="configuracoes" element={<Settings />} />
          <Route path="caixa" element={<Cash />} />
          <Route path="*" element={<Navigate to="/admin" replace />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <Toaster />
    </>
  );
}
