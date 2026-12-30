// ① 멤버 정보. 여기를 고치면 화면과 대답이 함께 바뀌어요.
//    photo: images 폴더의 사진 이름 (.jpg 같은 확장자는 빼고 적어요)
const members = [
  { name: "송하영", photo: "images/하영",  month: 9, day: 29, year: 1997, extra: "팀의 리더예요." },
  { name: "박지원", photo: "images/지원",    month: 3, day: 20, year: 1998, extra: "맑은 목소리를 떠올리며 노래를 들어 보세요." },
  { name: "이채영", photo: "images/채영", month: 5, day: 14, year: 2000, extra: "2025 KBS 가요대축제의 '짧은치마' 무대가 화제였어요." },
  { name: "이나경", photo: "images/나경",  month: 6, day: 1,  year: 2000, extra: "'슈퍼E나경'이라는 유튜브를 시작했어요." },
  { name: "백지헌", photo: "images/지헌",   month: 4, day: 17, year: 2003, extra: "팀의 막내예요." },
];

// ② 화면에서 자주 쓰는 부분 찾아 두기
const $ = (id) => document.getElementById(id);
let current = null; // 지금 대화 중인 멤버
const logs = {};    // 멤버별 대화 기록 (새로고침하면 지워져요)

// ③ 얼굴 만들기: 사진이 없으면 이름(두 글자)을 보여 줘요
const types = ["jpg", "jpeg", "png", "webp", "jfif", "gif", "avif"];
function makeFace(box, member) {
  box.textContent = member.name.slice(1);
  const img = new Image();
  img.alt = member.name;
  let i = 0;
  img.onload = () => box.replaceChildren(img); // 사진을 찾았을 때만 교체
  img.onerror = () => {                        // 못 찾으면 다음 확장자로 다시 시도
    i += 1;
    if (i < types.length) img.src = `${member.photo}.${types[i]}`;
  };
  img.src = `${member.photo}.${types[i]}`;
}

// ④ 첫 화면의 멤버 카드 만들기
members.forEach((member) => {
  const card = document.createElement("button");
  card.type = "button";
  card.className = "card";
  const face = document.createElement("span");
  face.className = "face";
  makeFace(face, member);
  card.append(face, member.name);
  card.onclick = () => openChat(member);
  $("members").append(card);
});

// ⑤ 채팅 열기
function openChat(member) {
  current = member;
  $("home").hidden = true;
  $("chat").hidden = false;
  $("chat-name").textContent = member.name + " 도우미 봇";
  makeFace($("chat-face"), member);
  $("messages").replaceChildren();

  if (!logs[member.name]) {
    logs[member.name] = [];
    addMessage(`안녕하세요! 🌷 저는 ${member.name} 님을 소개하는 도우미 봇이에요.\n아래 버튼을 눌러 보세요.`, "bot");
  } else {
    logs[member.name].forEach((m) => drawMessage(m.text, m.who)); // 이전 대화 다시 보여 주기
  }
  $("input").focus();
}

// ⑥ 말풍선 그리기와 저장
function drawMessage(text, who) {
  const bubble = document.createElement("div");
  bubble.className = "msg " + who;
  bubble.textContent = text; // 입력한 글을 글자 그대로만 보여 줘서 안전해요
  $("messages").append(bubble);
  $("messages").scrollTop = $("messages").scrollHeight;
}
function addMessage(text, who, member = current) {
  logs[member.name].push({ text, who });
  if (member === current) drawMessage(text, who);
}

// ⑦ 다음 생일까지 남은 날 계산
function daysToBirthday(member) {
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  let next = new Date(today.getFullYear(), member.month - 1, member.day);
  if (next < today) next.setFullYear(today.getFullYear() + 1);
  return Math.round((next - today) / 86400000);
}

// ⑧ 대답 고르기: 낱말이 들어 있는지 위에서부터 확인해요
function reply(text, member) {
  const has = (...words) => words.some((w) => text.includes(w));
  const pick = (list) => list[Math.floor(Math.random() * list.length)];

  if (has("죽고", "자살", "사라지고 싶"))
    return "많이 힘드시군요. 혼자 견디지 않으셨으면 해요.\n지금 자살예방상담전화 109(24시간)에 전화해 주세요.\n위급하면 119에 연락하고, 곁의 믿는 사람에게도 알려 주세요.";
  if (has("생일", "나이")) {
    const d = daysToBirthday(member);
    const info = `${member.name} 님의 생일은 ${member.year}년 ${member.month}월 ${member.day}일이에요.`;
    return info + (d === 0 ? "\n바로 오늘이에요! 🎂" : `\n다음 생일까지 ${d}일 남았어요 🎂`);
  }
  if (has("소개", "누구")) return `${member.name} 님은 프로미스나인 멤버예요. ${member.extra}`;
  if (has("데뷔")) return "프로미스나인은 2018년 1월 24일에 데뷔했어요 ✨";
  if (has("멤버")) return "지금은 송하영, 박지원, 이채영, 이나경, 백지헌 5명이에요.";
  if (has("노래", "추천", "곡"))
    return "오늘의 추천곡은 🎵 " + pick(["DM", "Stay This Way", "Supersonic", "LIKE YOU BETTER", "하얀 그리움"]);
  if (has("힘들", "슬퍼", "우울", "지쳐", "속상"))
    return "오늘 많이 애쓰셨어요. 🫂\n따뜻한 물 한 잔 마시고 잠깐 쉬어 가요. 무슨 일이 있었는지 적어 보셔도 좋아요.";
  if (has("안녕", "하이")) return pick(["반가워요! 😊", "어서 오세요, 좋은 하루예요 🌸"]);
  if (has("응원", "화이팅", "파이팅")) return "당신의 오늘을 응원해요! 화이팅 💪💕";
  return "대화를 더 진행하시려면 결제를 하셔야 됩니다.";
}

// ⑨ 메시지 보내기
function send(text) {
  text = text.trim();
  if (!text) return;           // 빈 칸은 보내지 않아요
  const member = current;      // 대답할 멤버를 기억해 둬요
  addMessage(text, "user");
  setTimeout(() => addMessage(reply(text, member), "bot", member), 500);
}

$("form").onsubmit = (e) => {
  e.preventDefault(); // 새로고침 막기
  send($("input").value);
  $("input").value = "";
};

// ⑩ 빠른 질문 버튼
["소개", "생일", "데뷔", "노래 추천", "힘들어", "응원해 줘"].forEach((label) => {
  const b = document.createElement("button");
  b.type = "button";
  b.textContent = label;
  b.onclick = () => send(label);
  $("quick").append(b);
});

// ⑪ 뒤로 가기
$("back").onclick = () => {
  $("chat").hidden = true;
  $("home").hidden = false;
};
