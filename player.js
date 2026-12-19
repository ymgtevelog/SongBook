// 動画は押したときだけ読み込み、同時に再生するのは1曲だけにします。
(() => {
  const audios = [...document.querySelectorAll('audio')];
  let open = null; // 再生中の動画 { box, saved }

  const stopAudio = (except) => audios.forEach((a) => { if (a !== except) a.pause(); });
  const closeVideo = () => {
    if (!open) return;
    open.box.replaceChildren(...open.saved);
    open.box.closest('.song').classList.remove('on');
    open = null;
  };

  const play = (box) => {
    closeVideo();
    stopAudio();
    const title = box.closest('.song').querySelector('h4').textContent;
    const frame = document.createElement('iframe');
    frame.src = `https://www.youtube-nocookie.com/embed/${box.dataset.yt}?autoplay=1&playsinline=1&rel=0`;
    frame.title = `${title}（YouTube動画）`;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    const close = document.createElement('button');
    close.type = 'button';
    close.className = 'close';
    close.textContent = '動画を閉じる';
    close.addEventListener('click', () => { closeVideo(); box.querySelector('a')?.focus(); });
    open = { box, saved: [...box.childNodes] };
    box.replaceChildren(frame, close);
    box.closest('.song').classList.add('on');
    box.scrollIntoView({ block: 'nearest' });
  };

  document.addEventListener('click', (ev) => {
    const link = ev.target.closest('.thumb[data-yt] a');
    if (!link || ev.ctrlKey || ev.metaKey || ev.shiftKey || ev.button) return;
    ev.preventDefault();
    play(link.closest('.thumb'));
  });

  audios.forEach((a) => a.addEventListener('play', () => {
    closeVideo();
    stopAudio(a);
    if ('mediaSession' in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: a.dataset.title, artist: '山形イベログ', album: '山形たびめぐり音楽帳' });
    }
  }));

  // 公開予定の動画：YouTubeで公開されると、自動で再生できる表示に切り替わります。
  const size = (url) => new Promise((done) => {
    const img = new Image();
    img.onload = () => done(img.naturalWidth);
    img.onerror = () => done(0);
    img.src = url;
  });
  document.querySelectorAll('.thumb.wait').forEach(async (box) => {
    const id = box.dataset.yt;
    const thumb = `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;
    if (await size(thumb) <= 120) return; // 120px は「画像なし」の代替画像
    if (await size(`https://i.ytimg.com/vi/${id}/oar2.jpg`) > 120) box.dataset.tall = ''; // 縦型動画
    const a = document.createElement('a');
    a.href = `https://www.youtube.com/watch?v=${id}`;
    a.setAttribute('aria-label', `「${box.closest('.song').querySelector('h4').textContent}」の動画を再生`);
    const img = new Image(320, 180);
    img.src = thumb;
    img.alt = '';
    const mark = document.createElement('span');
    mark.className = 'play';
    a.append(img, mark);
    box.replaceChildren(a);
    box.classList.remove('wait');
  });
})();
