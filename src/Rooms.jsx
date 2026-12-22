import {useEffect, useState} from 'react';

export default function Rooms({onBookRoom}) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState('');

  async function retire(room) {
    setBusy(true);
    try {
      const response = await fetch('/api/rooms/' + room.id + '/retire', {
        method: 'PATCH', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({confirmed: true}),
      });
      if (!response.ok) throw new Error();
      setRooms((list) => list.filter((item) => item.id !== room.id));
      setNotice(room.name + ' đã ngừng nhận lịch. Xem các lịch đã đặt ở mục Lịch sử.');
      setPending(null);
    } catch {
      setNotice('Chưa xác minh được trạng thái. Vui lòng tải lại trang.');
    } finally {
      setBusy(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch('/api/rooms')
      .then((response) => {
        if (!response.ok) throw new Error('Không tải được danh sách phòng');
        return response.json();
      })
      .then((data) => {
        if (active) {
          setRooms(data);
          setLoading(false);
        }
      })
      .catch((err) => {
        if (active) {
          setError(err.message);
          setLoading(false);
        }
      });
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <p className="status-text">Đang tải danh sách phòng...</p>;
  }

  if (error) {
    return <p className="error-text">{error}</p>;
  }

  if (rooms.length === 0) {
    return (
      <div className="empty-state">
        <p>Không còn phòng nhận lịch. {notice}</p>
      </div>
    );
  }

  return (
    <section aria-label="Danh sách phòng họp">
      <p className="rooms-subtitle">Chọn phòng họp phù hợp và đặt lịch nhanh chóng</p>
      {notice && <p role="status">{notice}</p>}
      <div className="room-grid">
        {rooms.map((room) => (
          <article key={room.id} className="room-card">
            <div className="room-card-info">
              <h2 className="room-name">{room.name}</h2>
              <p className="room-capacity">Sức chứa: {room.capacity} người</p>
            </div>
            {pending === room.id ? (
              <div className="retire-panel">
                <strong>Ngừng dùng {room.name}?</strong>
                <p>Lịch đã đặt vẫn giữ nguyên. Không thể đặt mới hoặc đổi giờ.</p>
                <button className="btn-primary" disabled={busy} onClick={() => retire(room)}>Xác nhận ngừng</button>
                <button className="btn-secondary" disabled={busy} onClick={() => setPending(null)}>Quay lại</button>
              </div>
            ) : <>
            <button
              type="button"
              className="btn-primary room-book-btn"
              onClick={() => onBookRoom(room.id)}
            >
              Đặt phòng này
            </button>
            <button className="btn-secondary" disabled={busy} onClick={() => setPending(room.id)}>Ngừng dùng</button>
            </>}
          </article>
        ))}
      </div>
    </section>
  );
}
