import { useEffect, useState } from "react";
import { Link } from "react-router";
import { useAuth } from "../../contexts/AuthContext";
import "./orders.css";

interface OrderProduct {
  count: number;
  price: number;
  product: {
    _id: string;
    title: string;
    imageCover: string;
  };
}

interface Order {
  _id: string;
  id: number;
  totalOrderPrice: number;
  paymentMethodType: string;
  isPaid: boolean;
  isDelivered: boolean;
  createdAt: string;
  cartItems: OrderProduct[];
  shippingAddress?: {
    details: string;
    phone: string;
    city: string;
  };
}

function optimizeImage(url: string, width: number) {
  if (!url) return "";
  return `https://wsrv.nl/?url=${encodeURIComponent(url)}&w=${width}&q=70&output=webp`;
}

export default function Orders() {
  const { user } = useAuth();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!user?._id) return;

    async function fetchOrders() {
      setLoading(true);
      setError(null);
      try {
        const res = await fetch(
          `https://ecommerce.routemisr.com/api/v1/orders/user/${user?._id}`,
        );
        const data = await res.json();
        setOrders(Array.isArray(data) ? data : []);
      } catch (err) {
        console.error("Error fetching orders:", err);
        setError("حصل خطأ في تحميل الأوردرز");
      } finally {
        setLoading(false);
      }
    }

    fetchOrders();
  }, [user?._id]);

  if (loading) {
    return <div className="orders-status">Loading orders...</div>;
  }

  if (error) {
    return <div className="orders-status">{error}</div>;
  }

  if (orders.length === 0) {
    return (
      <div className="orders-empty">
        <p>You haven't placed any orders yet.</p>
        <Link to="/products" className="orders-browse-link">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="orders-page">
      <h1 className="orders-title">My Orders</h1>

      {orders.reverse().map((order) => (
        <div key={order._id} className="order-card">
          <div className="order-card-header">
            <div>
              <span className="order-id">Order #{order.id}</span>
              <span className="order-date">
                {new Date(order.createdAt).toLocaleDateString()}
              </span>
            </div>
            <div className="order-status">
              <span
                className={`order-badge ${order.isPaid ? "paid" : "unpaid"}`}
              >
                {order.isPaid ? "Paid" : "Cash on Delivery"}
              </span>
              <span
                className={`order-badge ${order.isDelivered ? "delivered" : "pending"}`}
              >
                {order.isDelivered ? "Delivered" : "Pending"}
              </span>
            </div>
          </div>

          <div className="order-items">
            {order.cartItems.map((item, idx) => (
              <div key={idx} className="order-item">
                <img
                  src={optimizeImage(item.product.imageCover, 60)}
                  alt={item.product.title}
                  loading="lazy"
                />
                <span className="order-item-title">{item.product.title}</span>
                <span className="order-item-count">x{item.count}</span>
                <span className="order-item-price">{item.price} EGP</span>
              </div>
            ))}
          </div>

          <div className="order-card-footer">
            <span>Total</span>
            <span className="order-total">{order.totalOrderPrice} EGP</span>
          </div>
        </div>
      ))}
    </div>
  );
}
