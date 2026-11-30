import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { io } from 'socket.io-client';
import { ArrowRight, Flame } from 'lucide-react';

const stages = ['Order received', 'In the kitchen', 'Out for delivery', 'Delivered'];
const stageIndex = status => Math.max(0, stages.indexOf(status));
const money = value => `₹${Number(value || 0).toLocaleString('en-IN')}`;

export default function Track() {
  const { id } = useParams();
  const order = useMemo(() => {
    try { return JSON.parse(localStorage.getItem('ec-last-order') || 'null'); }
    catch { return null; }
  }, []);
  const orderId = id === 'latest' ? (order?.id || order?._id) : id;
  const [active, setActive] = useState(() => stageIndex(order?.status));
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (!orderId) return undefined;
    const socket = io({ transports: ['websocket'] });
    socket.on('connect', () => setConnected(true));
    socket.on('disconnect', () => setConnected(false));
    socket.on('order:status', event => {
      if (String(event.id) === String(orderId)) setActive(stageIndex(event.status));
    });
    return () => socket.disconnect();
  }, [orderId]);

  const eta = order?.createdAt
    ? new Date(new Date(order.createdAt).getTime() + 35 * 60 * 1000)
    : null;
  const etaText = active >= 3 ? 'Delivered' : eta && eta > new Date()
    ? `Estimated arrival ${eta.toLocaleTimeString('en-IN', { hour: 'numeric', minute: '2-digit' })}`
    : active === 2 ? 'Your order is on its way' : 'Usually at your door in about 35 minutes';
  const descriptions = [
    'We’ve got it. The oven is warming up.',
    'Our pizza people are making your order with care.',
    'Fresh from the oven and on the way to you.',
    'It’s here. Time to make this a good night.',
  ];

  if (!orderId) return <div className="page-shell tracking"><div className="page-top"><div className="eyebrow">THE JOURNEY TO YOUR DOOR</div><h1>Good things are <em>in motion.</em></h1></div><div className="empty-state"><Flame size={30}/><h2>No order to track yet.</h2><p>Place an order and we’ll keep you posted here.</p><Link to="/menu" className="button dark">Explore the menu <ArrowRight size={17}/></Link></div></div>;

  return <div className="page-shell tracking">
    <div className="page-top"><div className="eyebrow">THE JOURNEY TO YOUR DOOR</div><h1>Good things are <em>in motion.</em></h1><p>Order #{orderId} · Follow its progress live.</p></div>
    <div className="track-card">
      <div className="track-illustration"><span>✦</span><Flame size={44} fill="currentColor"/><span>✦</span></div>
      <h2>{stages[active]}</h2><p>{descriptions[active]}</p>
      <p className="track-eta">{etaText}</p>
      {order?.items?.length > 0 && <div className="track-order-summary"><strong>Your order</strong><span>{order.items.map(item => `${item.quantity || item.qty || 1} × ${item.name}`).join(' · ')}</span><b>{money(order.total)}</b></div>}
      <div className="track-stages">{stages.map((stage, i) => <div className={i <= active ? 'track-stage reached' : 'track-stage'} key={stage}><span>{i < active ? '✓' : `0${i + 1}`}</span><small>{stage}</small></div>)}</div>
      <div className="live-status"><span className={connected ? 'live-indicator connected' : 'live-indicator'}/>{connected ? 'Live kitchen updates connected' : 'Live updates reconnecting'}</div>
      <Link to="/my-orders" className="text-link">View all your orders <ArrowRight size={15}/></Link>
    </div>
  </div>;
}
