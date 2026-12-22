import test from 'node:test';
import assert from 'node:assert/strict';
import {once} from 'node:events';

test('Ngừng phòng chỉ thay đổi trạng thái phòng', async (t) => {
  process.env.BOOKING_DB = ':memory:';
  process.env.BOOKING_PORT = '0';
  const {server} = await import('./server/index.js');
  t.after(() => server.close());
  if (!server.listening) await once(server, 'listening');
  async function api(path, status, method = 'GET', data) {
    const res = await fetch('http://localhost:' + server.address().port + '/api/' + path,
      {method, body: JSON.stringify(data)});
    assert.equal(res.status, status, path);
    return res.json();
  }
  const form = {roomId: 1, owner: 'Nam', title: 'Họp', date: '2099-01-01', startTime: '10:00', endTime: '11:00'};
  await api('bookings', 201, 'POST', form);
  await api('bookings/1/cancel', 200, 'PATCH');
  const rows = async () => (await api('history', 200)).map(({retiredAt, ...row}) => row);
  const before = await rows();
  assert.ok(before.some((b) => b.cancelledAt));
  const path = 'rooms/1/retire';
  await api('rooms/1', 404, 'DELETE');
  await api(path, 400, 'PATCH', {confirmed: 'true'});
  await api(path, 400, 'PATCH');
  await api('rooms/99/retire', 404, 'PATCH', {confirmed: true});
  assert.equal((await api('rooms', 200)).length, 3);
  const stop = () => api(path, 200, 'PATCH', {confirmed: true});
  const first = await stop();
  assert.ok(first.retiredAt);
  assert.deepEqual(await stop(), first);
  assert.deepEqual((await api('rooms', 200)).map((r) => r.id), [2, 3]);
  await api('bookings', 409, 'POST', {...form, date: '2099-01-02'});
  await api('bookings/4/reschedule', 409, 'PATCH', {startTime: '11:00', endTime: '12:00'});
  assert.deepEqual(await rows(), before);
  await api('bookings', 201, 'POST', {...form, roomId: 2});
  await api('bookings/4/cancel', 200, 'PATCH');
});
