// 문제 데이터: 4개 카테고리, 총 80문제 (각 카테고리 20문제: 한국사/과학/세계지리/문학)
// 작성 시 "pros/4. pro.md" 교차 검증 가이드라인 준수
//  - 정답이 하나뿐이도록 기준 명시
//  - 최상급 표현은 측정 기준 명시
//  - 변할 수 있는 정보는 시점 명시

const quizData = [
  // ===== 한국사 (20) =====
  {
    id: 1,
    category: "한국사",
    difficulty: "easy",
    question: "조선을 건국한 왕은?",
    options: ["이성계", "왕건", "이방원", "세종"],
    correctAnswer: 0,
    explanation: "이성계는 1392년 조선을 건국하고 태조가 되었습니다."
  },
  {
    id: 2,
    category: "한국사",
    difficulty: "easy",
    question: "훈민정음을 창제한 조선의 왕은?",
    options: ["태종", "세종", "성종", "정조"],
    correctAnswer: 1,
    explanation: "세종대왕은 1443년 훈민정음을 창제하고 1446년 반포했습니다."
  },
  {
    id: 3,
    category: "한국사",
    difficulty: "medium",
    question: "임진왜란이 발발한 연도는?",
    options: ["1392년", "1592년", "1636년", "1876년"],
    correctAnswer: 1,
    explanation: "임진왜란은 1592년 일본이 조선을 침략하며 시작되었습니다."
  },
  {
    id: 4,
    category: "한국사",
    difficulty: "easy",
    question: "고려를 건국한 인물은?",
    options: ["궁예", "견훤", "왕건", "김유신"],
    correctAnswer: 2,
    explanation: "왕건은 918년 고려를 건국했습니다."
  },
  {
    id: 5,
    category: "한국사",
    difficulty: "hard",
    question: "676년 삼국통일을 완성한 신라의 왕은?",
    options: ["태종무열왕", "문무왕", "신문왕", "선덕여왕"],
    correctAnswer: 1,
    explanation: "문무왕은 676년 당나라 세력을 몰아내며 삼국통일을 완성했습니다."
  },
  {
    id: 6,
    category: "한국사",
    difficulty: "medium",
    question: "대한제국의 마지막 황제는?",
    options: ["고종", "순종", "철종", "헌종"],
    correctAnswer: 1,
    explanation: "순종은 대한제국의 마지막 황제로, 1910년 국권을 잃었습니다."
  },
  {
    id: 7,
    category: "한국사",
    difficulty: "easy",
    question: "광개토대왕은 어느 나라의 왕이었는가?",
    options: ["백제", "신라", "고구려", "가야"],
    correctAnswer: 2,
    explanation: "광개토대왕은 고구려의 제19대 왕으로 영토를 크게 확장했습니다."
  },
  {
    id: 8,
    category: "한국사",
    difficulty: "medium",
    question: "대한민국 임시정부가 수립된 연도는?",
    options: ["1910년", "1919년", "1945년", "1948년"],
    correctAnswer: 1,
    explanation: "대한민국 임시정부는 1919년 중국 상하이에서 수립되었습니다."
  },
  {
    id: 9,
    category: "한국사",
    difficulty: "easy",
    question: "임진왜란 당시 거북선을 활용해 활약한 조선의 장군은?",
    options: ["권율", "이순신", "곽재우", "신립"],
    correctAnswer: 1,
    explanation: "이순신 장군은 거북선과 판옥선을 활용해 여러 해전에서 승리했습니다."
  },
  {
    id: 10,
    category: "한국사",
    difficulty: "hard",
    question: "세종대왕 재위 시기, 훈민정음 창제와 관련된 학문 연구 기관은?",
    options: ["홍문관", "집현전", "규장각", "성균관"],
    correctAnswer: 1,
    explanation: "집현전은 세종대왕이 학문 연구를 위해 육성한 기관으로 훈민정음 창제에 기여했습니다."
  },
  {
    id: 11,
    category: "한국사",
    difficulty: "medium",
    question: "1776년 정조가 설치한, 왕실 도서관 겸 학술 연구·정책 자문 기구는?",
    options: ["집현전", "홍문관", "성균관", "규장각"],
    correctAnswer: 3,
    explanation: "규장각은 1776년 정조가 설립한 기구로, 왕실 서적을 관리하며 학술 연구와 정책 자문 역할을 담당했습니다."
  },
  {
    id: 12,
    category: "한국사",
    difficulty: "medium",
    question: "병자호란이 발발한 연도는?",
    options: ["1592년", "1876년", "1636년", "1910년"],
    correctAnswer: 2,
    explanation: "병자호란은 1636년 청나라가 조선을 침략한 전쟁입니다."
  },
  {
    id: 13,
    category: "한국사",
    difficulty: "medium",
    question: "1876년 조선이 일본과 체결한, 근대적 성격의 최초 조약으로 평가받는 조약은?",
    options: ["강화도조약", "을사늑약", "한일병합조약", "제물포조약"],
    correctAnswer: 0,
    explanation: "강화도조약(1876년)은 조선이 외국과 맺은 근대적 성격의 최초 조약으로 평가받습니다."
  },
  {
    id: 14,
    category: "한국사",
    difficulty: "hard",
    question: "1894년 신분제 폐지 등 근대적 제도 개혁이 추진된 사건은?",
    options: ["임오군란", "갑신정변", "동학농민운동", "갑오개혁"],
    correctAnswer: 3,
    explanation: "갑오개혁은 1894년 신분제 폐지 등 조선의 근대적 제도 개혁을 추진한 사건입니다."
  },
  {
    id: 15,
    category: "한국사",
    difficulty: "easy",
    question: "1919년 3월 전국적으로 일어난 대규모 독립운동은?",
    options: ["광주학생항일운동", "3·1운동", "국채보상운동", "6·10만세운동"],
    correctAnswer: 1,
    explanation: "3·1운동은 1919년 3월 1일 전국에서 일어난 대규모 독립운동입니다."
  },
  {
    id: 16,
    category: "한국사",
    difficulty: "hard",
    question: "대동법을 조선 최초로 시행한 왕은?",
    options: ["인조", "효종", "광해군", "숙종"],
    correctAnswer: 2,
    explanation: "광해군은 1608년 경기도에서 대동법을 처음 시행했고, 이후 전국으로 확대되었습니다."
  },
  {
    id: 17,
    category: "한국사",
    difficulty: "medium",
    question: "612년 살수대첩에서 수나라의 대군을 물리친 고구려의 장군은?",
    options: ["을지문덕", "강감찬", "양만춘", "연개소문"],
    correctAnswer: 0,
    explanation: "을지문덕은 612년 살수대첩에서 수나라의 대군을 크게 물리쳤습니다."
  },
  {
    id: 18,
    category: "한국사",
    difficulty: "medium",
    question: "1019년 귀주대첩에서 거란(요)군을 크게 물리친 고려의 장수는?",
    options: ["서희", "윤관", "척준경", "강감찬"],
    correctAnswer: 3,
    explanation: "강감찬은 1019년 귀주대첩에서 거란(요)군을 크게 물리쳤습니다."
  },
  {
    id: 19,
    category: "한국사",
    difficulty: "easy",
    question: "대한민국에서 한글날은 매년 몇 월 며칠인가?",
    options: ["10월 3일", "10월 9일", "9월 9일", "5월 15일"],
    correctAnswer: 1,
    explanation: "대한민국의 한글날은 훈민정음 반포를 기념해 매년 10월 9일로 지정되어 있습니다."
  },
  {
    id: 20,
    category: "한국사",
    difficulty: "medium",
    question: "조선 후기 숙종 대 이후 전국적으로 널리 유통된 화폐는?",
    options: ["조선통보", "해동통보", "상평통보", "건원중보"],
    correctAnswer: 2,
    explanation: "상평통보는 조선 숙종 대(1678년) 이후 전국적으로 유통된 대표적 화폐입니다."
  },

  // ===== 과학 (20) =====
  {
    id: 21,
    category: "과학",
    difficulty: "easy",
    question: "물의 화학식은?",
    options: ["CO2", "H2O", "O2", "NaCl"],
    correctAnswer: 1,
    explanation: "물은 수소 원자 2개와 산소 원자 1개로 이루어진 H2O입니다."
  },
  {
    id: 22,
    category: "과학",
    difficulty: "easy",
    question: "태양계에서 부피 기준으로 가장 큰 행성은?",
    options: ["토성", "천왕성", "목성", "해왕성"],
    correctAnswer: 2,
    explanation: "목성은 태양계 행성 중 부피와 질량 모두 가장 큽니다."
  },
  {
    id: 23,
    category: "과학",
    difficulty: "medium",
    question: "진공 상태에서 빛의 속도는 초당 약 몇 km인가?",
    options: ["약 3만km", "약 30만km", "약 300만km", "약 3천만km"],
    correctAnswer: 1,
    explanation: "진공에서 빛의 속도는 초당 약 299,792km(약 30만km)입니다."
  },
  {
    id: 24,
    category: "과학",
    difficulty: "medium",
    question: "인체 혈액에서 산소를 운반하는 역할을 하는 세포는?",
    options: ["백혈구", "혈소판", "적혈구", "림프구"],
    correctAnswer: 2,
    explanation: "적혈구는 헤모글로빈을 통해 산소를 온몸에 운반합니다."
  },
  {
    id: 25,
    category: "과학",
    difficulty: "medium",
    question: "만유인력의 법칙을 발견한 과학자는?",
    options: ["갈릴레이", "뉴턴", "아인슈타인", "케플러"],
    correctAnswer: 1,
    explanation: "아이작 뉴턴은 1687년 만유인력의 법칙을 정립했습니다."
  },
  {
    id: 26,
    category: "과학",
    difficulty: "easy",
    question: "원소기호 'Fe'가 나타내는 원소는?",
    options: ["구리", "철", "은", "아연"],
    correctAnswer: 1,
    explanation: "Fe는 라틴어 'ferrum'에서 유래한 철의 원소기호입니다."
  },
  {
    id: 27,
    category: "과학",
    difficulty: "hard",
    question: "식물 세포에서 광합성이 주로 일어나는 소기관은?",
    options: ["미토콘드리아", "엽록체", "리보솜", "핵"],
    correctAnswer: 1,
    explanation: "엽록체는 엽록소를 포함해 빛에너지를 화학에너지로 전환합니다."
  },
  {
    id: 28,
    category: "과학",
    difficulty: "easy",
    question: "건강한 성인의 평균 정상 체온은?",
    options: ["약 34.5도", "약 36.5도", "약 38.5도", "약 40.5도"],
    correctAnswer: 1,
    explanation: "사람의 평균 정상 체온은 약 36.5도(구강 기준)입니다."
  },
  {
    id: 29,
    category: "과학",
    difficulty: "medium",
    question: "마그마가 지표로 분출해 굳어져 만들어지는 암석 종류는?",
    options: ["퇴적암", "변성암", "화성암", "석회암"],
    correctAnswer: 2,
    explanation: "화산 활동으로 마그마가 식어 굳으면 화성암이 만들어집니다."
  },
  {
    id: 30,
    category: "과학",
    difficulty: "hard",
    question: "1905년 특수상대성이론을 발표한 과학자는?",
    options: ["막스 플랑크", "닐스 보어", "아인슈타인", "베르너 하이젠베르크"],
    correctAnswer: 2,
    explanation: "알베르트 아인슈타인은 1905년 특수상대성이론을 발표했습니다."
  },
  {
    id: 31,
    category: "과학",
    difficulty: "easy",
    question: "지구의 유일한 자연위성은?",
    options: ["달", "화성", "금성", "목성"],
    correctAnswer: 0,
    explanation: "달은 지구 주위를 도는 유일한 자연위성입니다."
  },
  {
    id: 32,
    category: "과학",
    difficulty: "easy",
    question: "원소기호 'Au'가 나타내는 원소는?",
    options: ["은", "알루미늄", "안티모니", "금"],
    correctAnswer: 3,
    explanation: "금의 원소기호는 라틴어 'aurum'에서 유래한 Au입니다."
  },
  {
    id: 33,
    category: "과학",
    difficulty: "medium",
    question: "성인 인체의 뼈는 총 몇 개인가?",
    options: ["206개", "106개", "306개", "406개"],
    correctAnswer: 0,
    explanation: "성인 인체의 뼈는 일반적으로 206개로 알려져 있습니다."
  },
  {
    id: 34,
    category: "과학",
    difficulty: "medium",
    question: "pH 7은 무엇을 나타내는가?",
    options: ["강산성", "약산성", "강염기성", "중성"],
    correctAnswer: 3,
    explanation: "pH 7은 산성도 염기성도 아닌 중성을 나타냅니다."
  },
  {
    id: 35,
    category: "과학",
    difficulty: "medium",
    question: "물체에 외부 힘이 작용하지 않으면 현재의 운동 상태를 유지한다는 법칙은?",
    options: [
      "관성의 법칙(뉴턴 제1법칙)",
      "가속도의 법칙(뉴턴 제2법칙)",
      "작용·반작용의 법칙(뉴턴 제3법칙)",
      "케플러의 법칙"
    ],
    correctAnswer: 0,
    explanation: "뉴턴 제1법칙(관성의 법칙)은 외부 힘이 작용하지 않으면 물체가 현재의 운동 상태를 유지한다는 법칙입니다."
  },
  {
    id: 36,
    category: "과학",
    difficulty: "hard",
    question: "1953년 DNA의 이중나선 구조를 처음 규명한 것으로 널리 알려진 두 과학자는?",
    options: ["멘델과 다윈", "파스퇴르와 코흐", "프랭클린과 윌킨스", "왓슨과 크릭"],
    correctAnswer: 3,
    explanation: "왓슨과 크릭은 1953년 DNA의 이중나선 구조를 규명한 것으로 널리 알려져 있습니다."
  },
  {
    id: 37,
    category: "과학",
    difficulty: "medium",
    question: "지구 대기에서 부피 비율이 가장 높은 기체는?",
    options: ["질소", "산소", "이산화탄소", "아르곤"],
    correctAnswer: 0,
    explanation: "지구 대기는 부피 기준으로 약 78%가 질소로 이루어져 있습니다."
  },
  {
    id: 38,
    category: "과학",
    difficulty: "easy",
    question: "다음 중 헬륨의 원소기호는?",
    options: ["H", "Ne", "Li", "He"],
    correctAnswer: 3,
    explanation: "헬륨의 원소기호는 He입니다."
  },
  {
    id: 39,
    category: "과학",
    difficulty: "medium",
    question: "상온의 공기 중에서 소리의 속도는 초당 약 몇 m인가?",
    options: ["약 34m", "약 340m", "약 3,400m", "약 34,000m"],
    correctAnswer: 1,
    explanation: "상온 공기 중 소리의 속도는 초당 약 340m입니다."
  },
  {
    id: 40,
    category: "과학",
    difficulty: "easy",
    question: "광합성 결과 식물이 만들어내는 물질은?",
    options: ["이산화탄소와 물", "질소와 수소", "포도당과 산소", "단백질과 지방"],
    correctAnswer: 2,
    explanation: "광합성은 이산화탄소와 물을 이용해 포도당과 산소를 만들어내는 과정입니다."
  },

  // ===== 세계지리 (20) =====
  {
    id: 41,
    category: "세계지리",
    difficulty: "easy",
    question: "면적 기준으로 세계에서 가장 넓은 대륙은?",
    options: ["아프리카", "아시아", "유럽", "북아메리카"],
    correctAnswer: 1,
    explanation: "아시아는 면적 약 4,400만km²로 세계에서 가장 넓은 대륙입니다."
  },
  {
    id: 42,
    category: "세계지리",
    difficulty: "medium",
    question: "전통적으로 세계에서 가장 긴 강으로 알려진 강은?",
    options: ["아마존강", "나일강", "양쯔강", "미시시피강"],
    correctAnswer: 1,
    explanation: "일반적으로 나일강(약 6,650km)이 세계 최장 하천으로 알려져 있으며, 측정 기준에 따라 아마존강과 순위 논쟁이 있습니다."
  },
  {
    id: 43,
    category: "세계지리",
    difficulty: "easy",
    question: "에펠탑이 위치한 도시는?",
    options: ["런던", "로마", "파리", "베를린"],
    correctAnswer: 2,
    explanation: "에펠탑은 프랑스 파리에 위치한 랜드마크입니다."
  },
  {
    id: 44,
    category: "세계지리",
    difficulty: "medium",
    question: "2024년 기준 인구가 가장 많은 나라는?",
    options: ["중국", "인도", "미국", "인도네시아"],
    correctAnswer: 1,
    explanation: "UN 발표에 따르면 2023년 인도가 중국을 추월해 세계 인구 1위 국가가 되었습니다."
  },
  {
    id: 45,
    category: "세계지리",
    difficulty: "easy",
    question: "열대(비극지) 사막 중 세계 최대 규모로 꼽히는 사하라 사막이 위치한 대륙은?",
    options: ["아시아", "아프리카", "남아메리카", "오세아니아"],
    correctAnswer: 1,
    explanation: "사하라 사막은 아프리카 북부에 위치하며 약 900만km²로 열대 사막 중 세계 최대 규모입니다. (강수량 기준으로 남극·북극의 극지 사막까지 포함하면 이보다 넓은 사막도 있습니다.)"
  },
  {
    id: 46,
    category: "세계지리",
    difficulty: "medium",
    question: "해발고도 기준으로 세계에서 가장 높은 산은?",
    options: ["K2", "에베레스트산", "킬리만자로산", "몽블랑산"],
    correctAnswer: 1,
    explanation: "에베레스트산은 해발 약 8,849m로 세계에서 가장 높은 산입니다."
  },
  {
    id: 47,
    category: "세계지리",
    difficulty: "easy",
    question: "면적 기준으로 세계에서 가장 큰 대양은?",
    options: ["대서양", "인도양", "태평양", "북극해"],
    correctAnswer: 2,
    explanation: "태평양은 지구 표면의 약 3분의 1을 차지하는 가장 큰 대양입니다."
  },
  {
    id: 48,
    category: "세계지리",
    difficulty: "easy",
    question: "그랜드캐니언이 위치한 나라는?",
    options: ["캐나다", "멕시코", "미국", "브라질"],
    correctAnswer: 2,
    explanation: "그랜드캐니언은 미국 애리조나주에 위치합니다."
  },
  {
    id: 49,
    category: "세계지리",
    difficulty: "hard",
    question: "면적 기준으로 세계에서 가장 작은 나라는?",
    options: ["모나코", "바티칸시국", "산마리노", "리히텐슈타인"],
    correctAnswer: 1,
    explanation: "바티칸시국은 면적 약 0.44km²로 세계에서 가장 작은 독립국입니다."
  },
  {
    id: 50,
    category: "세계지리",
    difficulty: "easy",
    question: "일본에서 가장 높은 산인 후지산이 위치한 나라는?",
    options: ["한국", "일본", "중국", "대만"],
    correctAnswer: 1,
    explanation: "후지산은 일본 혼슈 지방에 위치한 활화산입니다."
  },
  {
    id: 51,
    category: "세계지리",
    difficulty: "easy",
    question: "호주의 수도는?",
    options: ["캔버라", "시드니", "멜버른", "브리즈번"],
    correctAnswer: 0,
    explanation: "호주의 수도는 시드니가 아닌 캔버라입니다."
  },
  {
    id: 52,
    category: "세계지리",
    difficulty: "easy",
    question: "캐나다의 수도는?",
    options: ["토론토", "밴쿠버", "몬트리올", "오타와"],
    correctAnswer: 3,
    explanation: "캐나다의 수도는 토론토가 아닌 오타와입니다."
  },
  {
    id: 53,
    category: "세계지리",
    difficulty: "easy",
    question: "이집트의 수도는?",
    options: ["카이로", "알렉산드리아", "기자", "룩소르"],
    correctAnswer: 0,
    explanation: "이집트의 수도는 카이로입니다."
  },
  {
    id: 54,
    category: "세계지리",
    difficulty: "easy",
    question: "이탈리아의 수도는?",
    options: ["밀라노", "나폴리", "베네치아", "로마"],
    correctAnswer: 3,
    explanation: "이탈리아의 수도는 로마입니다."
  },
  {
    id: 55,
    category: "세계지리",
    difficulty: "medium",
    question: "아시아와 유럽의 경계 중 하나로 여겨지는, 튀르키예의 해협은?",
    options: ["보스포루스해협", "지브롤터해협", "말라카해협", "베링해협"],
    correctAnswer: 0,
    explanation: "보스포루스해협은 튀르키예를 가로지르며 아시아와 유럽의 경계 중 하나로 여겨집니다."
  },
  {
    id: 56,
    category: "세계지리",
    difficulty: "medium",
    question: "총 길이 기준으로 세계에서 가장 긴 대륙 산맥으로 꼽히는, 남아메리카의 산맥은?",
    options: ["로키산맥", "알프스산맥", "히말라야산맥", "안데스산맥"],
    correctAnswer: 3,
    explanation: "안데스산맥은 총 길이 약 7,000km로 세계에서 가장 긴 대륙 산맥으로 꼽힙니다."
  },
  {
    id: 57,
    category: "세계지리",
    difficulty: "medium",
    question: "면적 기준으로 세계에서 영토가 가장 넓은 나라는?",
    options: ["러시아", "캐나다", "중국", "미국"],
    correctAnswer: 0,
    explanation: "러시아는 면적 약 1,710만km²로 세계에서 영토가 가장 넓은 나라입니다."
  },
  {
    id: 58,
    category: "세계지리",
    difficulty: "hard",
    question: "수심 기준으로 세계에서 가장 깊은 호수로 알려진 것은?",
    options: ["카스피해", "수피리어호", "탕가니카호", "바이칼호"],
    correctAnswer: 3,
    explanation: "바이칼호는 최대 수심 약 1,642m로 세계에서 가장 깊은 호수로 알려져 있습니다."
  },
  {
    id: 59,
    category: "세계지리",
    difficulty: "hard",
    question: "낙차 기준으로 세계에서 가장 높은 폭포로 알려진, 베네수엘라의 폭포는?",
    options: ["앙헬폭포", "나이아가라폭포", "이과수폭포", "빅토리아폭포"],
    correctAnswer: 0,
    explanation: "앙헬폭포는 낙차 약 979m로 세계에서 가장 높은 폭포로 알려져 있습니다."
  },
  {
    id: 60,
    category: "세계지리",
    difficulty: "medium",
    question: "강수량이 극히 적어 극지를 제외하면 세계에서 가장 건조한 사막으로 꼽히는, 남아메리카의 사막은?",
    options: ["고비사막", "칼라하리사막", "모하비사막", "아타카마사막"],
    correctAnswer: 3,
    explanation: "아타카마사막은 강수량이 극히 적어 극지를 제외하면 세계에서 가장 건조한 사막으로 꼽힙니다."
  },

  // ===== 문학 (20) =====
  {
    id: 61,
    category: "문학",
    difficulty: "easy",
    question: "'춘향전'은 어느 나라의 고전 문학 작품인가?",
    options: ["중국", "일본", "한국", "베트남"],
    correctAnswer: 2,
    explanation: "춘향전은 조선 시대에 성립된 한국의 대표적인 고전 소설입니다."
  },
  {
    id: 62,
    category: "문학",
    difficulty: "easy",
    question: "'로미오와 줄리엣'을 쓴 작가는?",
    options: ["셰익스피어", "찰스 디킨스", "제인 오스틴", "마크 트웨인"],
    correctAnswer: 0,
    explanation: "윌리엄 셰익스피어는 16세기 영국의 극작가로 '로미오와 줄리엣'을 썼습니다."
  },
  {
    id: 63,
    category: "문학",
    difficulty: "medium",
    question: "소설 '노인과 바다'를 쓴 작가는?",
    options: ["존 스타인벡", "어니스트 헤밍웨이", "윌리엄 포크너", "스콧 피츠제럴드"],
    correctAnswer: 1,
    explanation: "어니스트 헤밍웨이는 1952년 '노인과 바다'를 발표했습니다."
  },
  {
    id: 64,
    category: "문학",
    difficulty: "hard",
    question: "한국 최초의 한글 소설로 널리 알려진 작품은?",
    options: ["홍길동전", "심청전", "흥부전", "구운몽"],
    correctAnswer: 0,
    explanation: "허균이 지은 것으로 전해지는 '홍길동전'은 한국 최초의 한글 소설로 널리 알려져 있습니다."
  },
  {
    id: 65,
    category: "문학",
    difficulty: "easy",
    question: "'어린왕자'를 쓴 프랑스 작가는?",
    options: ["빅토르 위고", "생텍쥐페리", "알베르 카뮈", "쥘 베른"],
    correctAnswer: 1,
    explanation: "앙투안 드 생텍쥐페리는 1943년 '어린왕자'를 발표했습니다."
  },
  {
    id: 66,
    category: "문학",
    difficulty: "medium",
    question: "'돈키호테'를 쓴 스페인 작가는?",
    options: ["세르반테스", "로르카", "네루다", "보르헤스"],
    correctAnswer: 0,
    explanation: "미겔 데 세르반테스는 1605년 '돈키호테' 1부를 발표했습니다."
  },
  {
    id: 67,
    category: "문학",
    difficulty: "hard",
    question: "1917년 발표되어 한국 최초의 근대 장편소설로 평가받는 작품은?",
    options: ["무정", "감자", "메밀꽃 필 무렵", "삼대"],
    correctAnswer: 0,
    explanation: "이광수의 '무정'은 1917년 발표된 한국 최초의 근대 장편소설로 평가받습니다."
  },
  {
    id: 68,
    category: "문학",
    difficulty: "medium",
    question: "'레미제라블'을 쓴 프랑스 작가는?",
    options: ["빅토르 위고", "알렉상드르 뒤마", "에밀 졸라", "귀스타브 플로베르"],
    correctAnswer: 0,
    explanation: "빅토르 위고는 1862년 '레미제라블'을 발표했습니다."
  },
  {
    id: 69,
    category: "문학",
    difficulty: "medium",
    question: "그리스 서사시 '일리아드'와 '오디세이아'의 저자로 전해지는 인물은?",
    options: ["소포클레스", "호메로스", "헤로도토스", "플라톤"],
    correctAnswer: 1,
    explanation: "호메로스는 고대 그리스의 서사시인으로 두 작품의 저자로 전해집니다."
  },
  {
    id: 70,
    category: "문학",
    difficulty: "hard",
    question: "조선 후기 실학자로 '목민심서'를 저술한 인물은?",
    options: ["박지원", "정약용", "홍대용", "이익"],
    correctAnswer: 1,
    explanation: "정약용은 조선 후기 실학자로 지방관의 자세를 다룬 '목민심서'를 저술했습니다."
  },
  {
    id: 71,
    category: "문학",
    difficulty: "medium",
    question: "엘리자베스 베넷을 주인공으로 한, 제인 오스틴의 소설은?",
    options: ["폭풍의 언덕", "제인 에어", "오만과 편견", "위대한 개츠비"],
    correctAnswer: 2,
    explanation: "제인 오스틴은 엘리자베스 베넷을 주인공으로 한 '오만과 편견'을 1813년 발표했습니다."
  },
  {
    id: 72,
    category: "문학",
    difficulty: "medium",
    question: "'위대한 개츠비'를 쓴 미국 작가는?",
    options: ["헤밍웨이", "포크너", "스타인벡", "스콧 피츠제럴드"],
    correctAnswer: 3,
    explanation: "스콧 피츠제럴드는 1925년 '위대한 개츠비'를 발표했습니다."
  },
  {
    id: 73,
    category: "문학",
    difficulty: "medium",
    question: "'1984'를 쓴 영국 작가는?",
    options: ["올더스 헉슬리", "윌리엄 골딩", "J.R.R. 톨킨", "조지 오웰"],
    correctAnswer: 3,
    explanation: "조지 오웰은 1949년 전체주의를 비판한 소설 '1984'를 발표했습니다."
  },
  {
    id: 74,
    category: "문학",
    difficulty: "easy",
    question: "'반지의 제왕'을 쓴 영국 작가는?",
    options: ["C.S. 루이스", "J.R.R. 톨킨", "조지 오웰", "루이스 캐럴"],
    correctAnswer: 1,
    explanation: "J.R.R. 톨킨은 '반지의 제왕' 3부작을 발표한 영국 작가입니다."
  },
  {
    id: 75,
    category: "문학",
    difficulty: "hard",
    question: "'죄와 벌'을 쓴 러시아 작가는?",
    options: ["톨스토이", "체호프", "도스토옙스키", "고골"],
    correctAnswer: 2,
    explanation: "도스토옙스키는 1866년 '죄와 벌'을 발표한 러시아 작가입니다."
  },
  {
    id: 76,
    category: "문학",
    difficulty: "medium",
    question: "판소리계 소설로 유명한, 흥부와 놀부 형제 이야기를 담은 한국 고전소설은?",
    options: ["심청전", "별주부전", "장화홍련전", "흥부전"],
    correctAnswer: 3,
    explanation: "흥부전은 흥부와 놀부 형제의 이야기를 담은 한국의 판소리계 고전소설입니다."
  },
  {
    id: 77,
    category: "문학",
    difficulty: "hard",
    question: "'변신'을 쓴, 체코 프라하 출신의 독일어 작가는?",
    options: ["헤르만 헤세", "토마스 만", "프란츠 카프카", "라이너 마리아 릴케"],
    correctAnswer: 2,
    explanation: "프란츠 카프카는 체코 프라하 출신으로 독일어로 작품을 쓴 작가이며, 1915년 '변신'을 발표했습니다."
  },
  {
    id: 78,
    category: "문학",
    difficulty: "medium",
    question: "희곡 '파우스트'를 쓴 독일 작가는?",
    options: ["프리드리히 실러", "토마스 만", "하인리히 하이네", "요한 볼프강 폰 괴테"],
    correctAnswer: 3,
    explanation: "요한 볼프강 폰 괴테는 독일 작가로 희곡 '파우스트'를 썼습니다."
  },
  {
    id: 79,
    category: "문학",
    difficulty: "hard",
    question: "고대 그리스 3대 비극 작가 중 한 명으로, '오이디푸스 왕'을 쓴 인물은?",
    options: ["아이스킬로스", "에우리피데스", "소포클레스", "아리스토파네스"],
    correctAnswer: 2,
    explanation: "소포클레스는 고대 그리스 3대 비극 작가 중 한 명으로, '오이디푸스 왕'을 썼습니다."
  },
  {
    id: 80,
    category: "문학",
    difficulty: "medium",
    question: "'폭풍의 언덕'을 쓴 영국 작가는?",
    options: ["샬럿 브론테", "제인 오스틴", "버지니아 울프", "에밀리 브론테"],
    correctAnswer: 3,
    explanation: "에밀리 브론테는 1847년 '폭풍의 언덕'을 발표한 영국 작가입니다."
  }
];
