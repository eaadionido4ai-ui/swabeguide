// The places made ready for a scene: what is cleared away, and what moves out of the actors' path.
export const SET = {
  clear(D) {
    const W = D.s.W;
    W.table.visible = false;
    W.chairs.forEach((c) => (c.visible = false));
    W.rocker.visible = false;
    return W;
  },
  sala(D, sky = 'sunny', room = 'day', m = 'play') {
    D.s.place('sala');
    D.sky(sky, 0, room);
    D.music(m);
    return SET.clear(D);
  },
  yard(D, sky = 'sunny', m = 'play') {
    D.s.place('yard');
    D.sky(sky);
    D.music(m);
    return SET.yard.ready(D);
  },
  field(D, sky = 'sunny', m = 'play') {
    const W = D.s.place('field');
    D.sky(sky);
    D.music(m);
    W.ramp.visible = true;
    return W;
  },
  silid(D, sky = 'sunny', room = 'day', m = 'play') {
    D.s.place('classroom');
    D.sky(sky, 0, room);
    D.music(m);
    return D.s.W;
  },
  mrf(D, sky = 'sunny', m = 'play') {
    const W = D.s.place('mrf');
    D.sky(sky);
    D.music(m);
    return W;
  },
  kanto(D, sky = 'sunny', m = 'play') {
    const W = D.s.place('kanto');
    D.sky(sky);
    D.music(m);
    return W;
  },
};
SET.yard.ready = (D) => {
  const W = D.s.W;
  W.ball.position.set(-1.55, 0.115, -1.15);
  W.truck.position.set(-1.3, 0, -1.42);
  return W;
};
