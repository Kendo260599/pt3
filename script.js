// script.js

/**
 * Hàm calculate() được gọi khi nhấn nút "Xem kết quả"
 * Nó đọc dữ liệu từ form, tính toán phong thủy và chấm điểm,
 * sau đó hiển thị kết quả vào các phần tử #result và #score.
 */
function calculate() {
  // 1. Đọc dữ liệu đầu vào từ form
  const birthdateEl = document.getElementById('birthdate');
  const birthhourEl = document.getElementById('birthhour');
  const genderEl    = document.getElementById('gender');
  const yearBuildEl = document.getElementById('yearBuild');
  const houseDirEl  = document.getElementById('houseDirection');

  const birthdate  = birthdateEl.value;
  const birthhour  = parseInt(birthhourEl.value, 10);
  const gender     = genderEl.value;
  const yearBuild  = parseInt(yearBuildEl.value, 10);
  const houseDir   = houseDirEl.value;

  // Nếu chưa nhập đủ, hiển thị cảnh báo
  if (!birthdate || isNaN(birthhour) || isNaN(yearBuild) || !houseDir) {
    alert('Vui lòng nhập đầy đủ Ngày sinh, Giờ sinh, Năm xây nhà và Hướng nhà.');
    return;
  }

  // 2. Tính Can Chi & Ngũ hành
  const by     = new Date(birthdate).getFullYear(); // năm sinh
  const stems  = ['Giáp','Ất','Bính','Đinh','Mậu','Kỷ','Canh','Tân','Nhâm','Quý'];
  const branches = ['Tý','Sửu','Dần','Mão','Thìn','Tỵ','Ngọ','Mùi','Thân','Dậu','Tuất','Hợi'];
  const stem   = stems[(by - 4) % 10];
  const branch = branches[(by - 4) % 12];
  const canChi = `${stem} ${branch}`;

  // Ngũ hành theo Can
  let element;
  if (['Giáp','Ất'].includes(stem))         element = 'Mộc';
  else if (['Bính','Đinh'].includes(stem))  element = 'Hỏa';
  else if (['Mậu','Kỷ'].includes(stem))     element = 'Thổ';
  else if (['Canh','Tân'].includes(stem))   element = 'Kim';
  else                                     element = 'Thủy';

  // 3. Tính Quái mệnh (Kua)
  let lastTwo = by % 100;
  let sumD    = Math.floor(lastTwo/10) + (lastTwo % 10);
  if (sumD > 9) sumD = Math.floor(sumD/10) + (sumD % 10);

  let K = by < 2000
        ? (gender === 'nam' ? 10 - sumD : 5 + sumD)
        : (gender === 'nam' ? 9  - sumD : 6 + sumD);

  if (K > 9) K = Math.floor(K/10) + (K % 10);

  const kuaMap = {1:'Khảm',2:'Khôn',3:'Chấn',4:'Tốn',6:'Càn',7:'Đoài',8:'Cấn',9:'Ly'};
  const kua    = K === 5
                 ? (gender === 'nam' ? 'Khôn' : 'Cấn')
                 : kuaMap[K];
  const quaiMenh = `${kua} Mệnh`;

  // 4. Tính tuổi xây nhà
  const age = yearBuild - by + 1;

  // 5. Kiểm tra đại kỵ: Kim Lâu, Tam Tai, Hoang Ốc
  const kimLau = [1,3,6,8].includes(age % 9);

  const tamTaiGroups = {
    'Thân': ['Thân','Tý','Thìn'],
    'Tỵ':   ['Tỵ','Dậu','Sửu'],
    'Hợi':  ['Hợi','Mão','Mùi'],
    'Dần':  ['Dần','Ngọ','Tuất']
  };
  const tamTai = Object.values(tamTaiGroups)
                        .some(arr => arr.includes(branch));

  const hoangSets = [
    ['Cấn','Đoài','Càn','Khảm'],
    ['Ly','Khôn','Chấn','Tốn'],
    ['Cấn','Khảm','Ly','Khôn'],
    ['Đoài','Chấn','Tốn','Cấn']
  ];
  const hoangOc = hoangSets.some(set => set.includes(kua));

  // 6. Đọc các yếu tố phong thủy xấu (checkbox)
  const badFactors = {
    deadEnd:            document.getElementById('deadEnd').checked,
    roadAtSide:         document.getElementById('roadAtSide').checked,
    nearGraveyard:      document.getElementById('nearGraveyard').checked,
    nearHospital:       document.getElementById('nearHospital').checked,
    nearTemple:         document.getElementById('nearTemple').checked,
    underFlyover:       document.getElementById('underFlyover').checked,
    houseLowerThanRoad: document.getElementById('houseLowerThanRoad').checked,
    oppositeBuilding:   document.getElementById('oppositeBuilding').checked,
    blockedFront:       document.getElementById('blockedFront').checked,
    columnOrTreeInFront:document.getElementById('columnOrTreeInFront').checked
  };

  // 7. Tính điểm tổng (100 điểm cơ bản)
  let score = 100;
  if (kimLau) score -= 15;
  if (tamTai) score -= 10;
  if (hoangOc) score -= 15;

  Object.values(badFactors).forEach(v => {
    if (v) score -= 5;
  });

  // Cộng điểm nếu hướng nhà hợp mệnh
  const goodDirs = {
    'Kim':  ['Tây','Tây Bắc','Đông Bắc'],
    'Mộc':  ['Đông','Đông Nam'],
    'Thủy':['Bắc','Đông Nam'],
    'Hỏa':  ['Nam'],
    'Thổ':  ['Tây Nam','Đông Bắc']
  };
  if (goodDirs[element]?.includes(houseDir)) {
    score += 10;
  }

  // 8. Hiển thị kết quả
  const resultBox = document.getElementById('result');
  const scoreBox  = document.getElementById('score');
  let html = `<h2>Kết quả tra cứu phong thủy</h2>
    <p><strong>Can Chi:</strong> ${canChi}</p>
    <p><strong>Ngũ hành:</strong> ${element}</p>
    <p><strong>Quái mệnh:</strong> ${quaiMenh}</p>
    <p><strong>Tuổi xây nhà:</strong> ${age}
      (${kimLau ? 'Phạm Kim Lâu':'OK Kim Lâu'},
       ${hoangOc ? 'Phạm Hoang Ốc':'OK Hoang Ốc'},
       ${tamTai ? 'Phạm Tam Tai':'OK Tam Tai'})</p>`;

  // Liệt kê yếu tố xấu
  const labels = {
    deadEnd: 'Nhà cuối hẻm cụt',
    roadAtSide: 'Đường đâm vào hông',
    nearGraveyard: 'Gần nghĩa địa',
    nearHospital: 'Gần bệnh viện',
    nearTemple: 'Gần chùa/miếu',
    underFlyover: 'Gần cầu vượt/đường cao tốc',
    houseLowerThanRoad: 'Nhà thấp hơn mặt đường',
    oppositeBuilding: 'Đối diện cao ốc lớn',
    blockedFront: 'Mặt tiền bị che',
    columnOrTreeInFront: 'Có cột điện/cây lớn chắn cửa'
  };

  const selectedBad = Object.entries(badFactors)
                            .filter(([_,v]) => v)
                            .map(([k,_]) => labels[k]);

  if (selectedBad.length) {
    html += `<h3>Yếu tố xấu đã chọn:</h3><ul>`;
    selectedBad.forEach(label => {
      html += `<li>${label}</li>`;
    });
    html += `</ul>`;
  } else {
    html += `<p>Không có yếu tố phong thủy xấu nào.</p>`;
  }

  resultBox.innerHTML = html;

  // Đánh giá tổng điểm
  let evalText = '';
  if (score >= 90)      evalText = 'Rất tốt';
  else if (score >= 75) evalText = 'Tốt';
  else if (score >= 60) evalText = 'Trung bình';
  else if (score >= 40) evalText = 'Yếu';
  else                  evalText = 'Rất xấu';

  scoreBox.innerHTML = `<h2>Điểm phong thủy: ${score}</h2>
                        <p>Đánh giá: ${evalText}</p>`;
}
