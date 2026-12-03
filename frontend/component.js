(() => {
  const byId = (id) => document.getElementById(id);
  const input = byId("verify-input");
  const button = byId("verify-btn");
  const historyKey = "veritas-ai-history-v1";
  let historyItems = [];
  let historyDeleteMode = false;
  const selectedHistory = new Set();

  try {
    const saved = JSON.parse(localStorage.getItem(historyKey) || "[]");
    historyItems = Array.isArray(saved) ? saved : [];
  } catch (_) {
    historyItems = [];
  }

  const samples = {
    "kinh-te": [
      "Federal Reserve officials signaled that interest rates are likely to remain unchanged while policymakers assess inflation data and labor market trends. The committee said it needs greater confidence that inflation is moving toward its target before considering rate reductions.",
      "Tài chính"
    ],
    "y-te": [
      "A viral post claims doctors are hiding a miracle cure that reverses every disease overnight. It offers no clinical evidence, named researchers, or links to a recognized medical organization.",
      "Y tế"
    ],
    "mang-xa-hoi": [
      "The social platform announced an update to its reporting menu for impersonation and manipulated media. The company published instructions in its help center and said the feature will roll out gradually.",
      "Mạng xã hội"
    ]
  };

  const suggestedArticles = {
    "Thời sự": [
      { title: "Thành phố lấy ý kiến về tuyến xe buýt mới", summary: "Mẫu thông báo lịch góp ý và kế hoạch giao thông công cộng.", text: "City officials published a draft bus route connecting three residential districts with the central railway station. Residents may submit comments before the council reviews the proposal next month." },
      { title: "Ủy ban công bố lịch thảo luận ngân sách", summary: "Mẫu tin về lịch họp và quy trình xem xét dự luật.", text: "The parliamentary budget committee released its public hearing schedule for a proposed infrastructure bill. The notice lists hearing dates and ways to submit written comments." },
      { title: "Cơ quan bầu cử mở công cụ tra cứu địa điểm bỏ phiếu", summary: "Mẫu hướng dẫn dịch vụ công có thể đối chiếu với nguồn chính thức.", text: "The election office opened an online lookup tool for registered voters to confirm their polling locations. Officials said the information will be updated as precinct changes are approved." },
      { title: "Bài đăng nói toàn bộ cuộc bầu cử đã bị hủy", summary: "Mẫu tin giật gân nhưng không nêu văn bản hay nguồn xác nhận.", text: "URGENT! A viral post claims the entire national election has been secretly cancelled. It links to no official notice, names no agency, and urges readers to share the claim immediately." },
      { title: "Cơ quan giao thông thông báo bảo trì cầu ban đêm", summary: "Mẫu tin dịch vụ có mốc thời gian và phạm vi cụ thể.", text: "The transport department announced overnight maintenance on the East River bridge on selected dates next month. One lane will close while pedestrian access remains open." },
      { title: "Quận mở đợt đăng ký hỗ trợ sau ngập", summary: "Mẫu thông báo cộng đồng nêu điều kiện và thời hạn đăng ký.", text: "The district office opened applications for household repair assistance after recent flooding. The public notice lists eligibility rules, required documents, and the submission deadline." }
    ],
    "Y tế": [
      { title: "Bệnh viện công bố khảo sát thời gian chờ khám", summary: "Mẫu tin y tế có số liệu tổng hợp và giới hạn phạm vi.", text: "A regional hospital network published a review of appointment waiting times across its clinics. The report compared anonymized records and noted that results varied by specialty." },
      { title: "Cơ quan y tế cập nhật hướng dẫn bệnh theo mùa", summary: "Mẫu hướng dẫn sức khỏe cần đọc cùng khuyến nghị chuyên môn.", text: "The public health department updated its seasonal illness guidance after reviewing local surveillance data. The notice describes common symptoms and when residents should contact a health professional." },
      { title: "Nghiên cứu thử nghiệm tin nhắn nhắc uống thuốc", summary: "Mẫu tường thuật thử nghiệm, không khẳng định kết quả vượt dữ liệu.", text: "Researchers evaluated a text message reminder program for adults managing long term prescriptions. The pilot measured attendance and refill rates at several clinics over six months." },
      { title: "Bài thuốc bí mật được quảng cáo chữa khỏi mọi bệnh", summary: "Mẫu khẳng định tuyệt đối nhưng không dẫn thử nghiệm lâm sàng.", text: "BREAKING! A viral post claims one secret ingredient cures every disease overnight. It names no clinical trial, researcher, medical organization, or verifiable source." },
      { title: "Phòng khám mở thêm lịch tư vấn dinh dưỡng", summary: "Mẫu thông tin dịch vụ có nơi tiếp nhận và thời gian cụ thể.", text: "A community clinic added nutrition consultation appointments for adults managing chronic conditions. The notice explains how to book and advises patients to bring their current care plans." },
      { title: "Bài đăng khẳng định trà thay thế mọi điều trị", summary: "Mẫu quảng cáo sức khỏe thiếu bằng chứng và nguồn đáng tin cậy.", text: "A social media post says an ordinary tea can replace every prescribed treatment and guarantee perfect health. It provides no clinical evidence or named medical experts." }
    ],
    "Tài chính": [
      { title: "Fed chờ thêm dữ liệu trước quyết định lãi suất", summary: "Mẫu tin chính sách tiền tệ có điều kiện và bối cảnh kinh tế.", text: "Federal Reserve officials said they would review recent inflation and labor market data before making another interest rate decision. The committee emphasized that future changes depend on incoming evidence." },
      { title: "Cơ quan thống kê công bố báo cáo giá tiêu dùng", summary: "Mẫu tin kinh tế nêu nhóm dữ liệu và thời điểm phát hành.", text: "The statistics agency released its monthly consumer price report on Friday. The publication tracks changes in housing, food, transport, and other categories." },
      { title: "Ngân hàng mở chương trình vay cho doanh nghiệp nhỏ", summary: "Mẫu thông báo chương trình kèm điều kiện và thời hạn.", text: "A regional bank introduced a lending support program for eligible small businesses. The announcement lists application dates, qualification requirements, and a customer contact channel." },
      { title: "Bài đăng hứa lợi nhuận chắc chắn trong một tuần", summary: "Mẫu lời mời đầu tư giật gân nhưng không nói rủi ro.", text: "Make guaranteed double returns in seven days with this secret investment opportunity. The post provides no registration details, risk disclosure, or independently verifiable evidence." },
      { title: "Quỹ hưu trí công bố báo cáo phân bổ tài sản", summary: "Mẫu thông tin tài chính có thể đối chiếu với báo cáo gốc.", text: "The public pension fund published its annual asset allocation report and outlined changes across several investment categories. The document includes methodology and long term risk disclosures." },
      { title: "Tin đồn ngân hàng trung ương bảo chứng tiền số", summary: "Mẫu tin lan truyền không dẫn thông báo hoặc hồ sơ chính thức.", text: "A viral message claims a central bank has secretly guaranteed a new digital coin. It provides no official statement, regulatory filing, or verifiable source for the claim." }
    ],
    "Mạng xã hội": [
      { title: "Nền tảng cập nhật công cụ báo cáo tài khoản giả", summary: "Mẫu tin sản phẩm số có thể đối chiếu với trang trợ giúp.", text: "The social platform announced an update to its reporting menu for impersonation and manipulated media. The company published instructions in its help center and said rollout will be gradual." },
      { title: "Ảnh mưa bão cũ được chia sẻ như sự kiện hiện tại", summary: "Mẫu kiểm tra ngữ cảnh và thời điểm đăng ảnh.", text: "A photograph shared online as a current storm scene first appeared during a different weather event several years earlier. Local officials asked users to verify dates before reposting." },
      { title: "Tin nhắn nói mọi tài khoản sẽ bị khóa lúc nửa đêm", summary: "Mẫu tin đồn yêu cầu chia sẻ nhanh nhưng không có nguồn.", text: "BREAKING! A forwarded message claims every account will be permanently deleted at midnight unless users send it to ten friends. The post links to no platform announcement." },
      { title: "Video người nổi tiếng quảng cáo sản phẩm thiếu nguồn gốc", summary: "Mẫu nội dung cần kiểm tra tài khoản gốc và bản ghi đầy đủ.", text: "A short clip appears to show a public figure endorsing a financial product. The post has no link to the original account or a complete recording." },
      { title: "Ảnh chụp màn hình lan truyền câu trích dẫn chưa rõ nguồn", summary: "Mẫu yêu cầu tìm lại bài đăng hoặc phát biểu ban đầu.", text: "A screenshot circulating online attributes a controversial statement to a public official. It includes no date, original post, recording, or link to a transcript." },
      { title: "Thư viện cảnh báo tin nhắn giả mạo tài khoản", summary: "Mẫu thông báo cộng đồng có thể xác nhận qua kênh đơn vị.", text: "The city library warned visitors about messages from accounts impersonating staff and requesting payment. Its notice lists official contact channels and says library services remain unchanged." }
    ],
    "Khoa học": [
      { title: "Kính thiên văn ghi nhận các vật thể ở xa", summary: "Mẫu tin khoa học phân biệt quan sát ban đầu với kết luận.", text: "An astronomy team reported observations of several distant objects during a survey. Researchers said follow up measurements are needed to confirm their orbits and physical properties." },
      { title: "Nghiên cứu khí hậu so sánh dữ liệu nhiều thập kỷ", summary: "Mẫu khoa học có phương pháp và độ bất định được nêu rõ.", text: "Scientists compared temperature records from monitoring stations over several decades. Their paper describes methods, uncertainty ranges, and regional differences in the measurements." },
      { title: "Nhóm nghiên cứu thử vật liệu điện cực mới", summary: "Mẫu kết quả phòng thí nghiệm chưa đồng nghĩa ứng dụng rộng rãi.", text: "A university team tested a new electrode material in laboratory battery cells. Early results showed changes in charging performance, but longer testing is still required." },
      { title: "Nhà phát minh tuyên bố tạo máy phát điện vĩnh cửu", summary: "Mẫu tuyên bố phi thường không có dữ liệu kiểm chứng độc lập.", text: "A sensational post claims a machine can produce unlimited electricity forever without an energy source. It offers no measurements, independent replication, or technical paper." },
      { title: "Bài viết nói phát hiện nước trên hành tinh xa", summary: "Mẫu tiêu đề khoa học cần đối chiếu nghiên cứu và mức độ chắc chắn.", text: "A headline claims scientists found water on a distant planet. The linked study describes indirect atmospheric observations and says additional measurements are needed." },
      { title: "Nghiên cứu vi nhựa công bố kết quả khảo sát mẫu nước", summary: "Mẫu tin nghiên cứu cần xem cách lấy mẫu và phạm vi kết luận.", text: "Researchers measured microplastic particles in water samples collected from several sites. The report details its sampling method and cautions that results do not represent every region." }
    ],
    "Khác": [
      { title: "Bảo tàng số hóa bộ bản đồ lịch sử mới tiếp nhận", summary: "Mẫu tin văn hóa có thông tin lưu trữ và kế hoạch công bố.", text: "The regional museum began digitizing a collection of historical maps donated by a local family. Curators said archival notes will be added as documents become available." },
      { title: "Thư viện điều chỉnh giờ mở cửa trong mùa thi", summary: "Mẫu thông báo dịch vụ có ngày áp dụng và địa điểm.", text: "The city library extended evening opening hours at two branches during the examination period. The notice lists dates and available study spaces." },
      { title: "Thành phố mở đăng ký hỗ trợ sửa nhà sau mưa lớn", summary: "Mẫu chương trình công cộng nêu điều kiện và thời hạn.", text: "The city opened applications for home repair assistance after recent flooding. The notice lists eligibility rules, required documents, and a submission deadline." },
      { title: "Cổ vật được cho là chứng minh nền văn minh bị che giấu", summary: "Mẫu khẳng định lịch sử gây sốc nhưng thiếu hồ sơ chuyên môn.", text: "A viral post says a newly found artifact proves historians hid an ancient civilization. It names no museum, excavation team, catalog record, or independent expert." },
      { title: "Khu học chính công bố lịch xe buýt học đường", summary: "Mẫu thông tin trường học có thể kiểm tra qua kênh chính thức.", text: "The school district published its updated bus schedule for the coming term. Families can review route times and contact the transport office about changes." },
      { title: "Cơ quan bảo tồn công bố khảo sát động vật hoang dã", summary: "Mẫu báo cáo môi trường kèm phạm vi và phương pháp khảo sát.", text: "The conservation agency released results from a wildlife survey across three protected areas. The report describes observation methods and notes limits in seasonal coverage." }
    ]
  };

  function renderTopicSuggestions() {
    const topic = byId("verify-topic").value;
    const articles = suggestedArticles[topic] || suggestedArticles["Khác"];
    const heading = byId("suggestion-heading");
    const count = byId("suggestion-count");
    const list = byId("topic-suggestions");
    heading.textContent = `Bài gợi ý · ${topic}`;
    count.textContent = `${articles.length} bài mẫu`;
    list.replaceChildren();
    articles.forEach((article) => {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "news-suggestion-card";
      card.innerHTML = '<span class="news-suggestion-tag">BÀI MẪU · NỘI DUNG MINH HỌA</span>';
      const title = document.createElement("strong");
      title.className = "news-suggestion-title";
      title.textContent = article.title;
      const summary = document.createElement("span");
      summary.className = "news-suggestion-summary";
      summary.textContent = article.summary;
      const action = document.createElement("span");
      action.className = "news-suggestion-action";
      action.textContent = "Dùng bài mẫu này →";
      card.append(title, summary, action);
      card.addEventListener("click", () => {
        input.value = article.text;
        showError("");
        input.focus();
        input.scrollIntoView({ behavior: "smooth", block: "center" });
      });
      list.appendChild(card);
    });
  }

  byId("verify-topic").addEventListener("change", renderTopicSuggestions);
  renderTopicSuggestions();

  function showError(message) {
    const el = byId("verify-error");
    el.textContent = message || "";
    el.classList.toggle("hidden", !message);
  }

  function updateResult(result) {
    const resultCard = byId("resultCard");
    const score = byId("gauge-score");
    const ring = byId("gauge-ring");
    const badge = byId("live-badge");
    const title = byId("live-title");
    const pReal = result ? Number(result.p_real) : 0;
    const pFake = result ? Number(result.p_fake) : 0;
    const confidence = result ? Number(result.confidence) : 0;
    const circumference = 263.89;

    resultCard.classList.toggle("result-danger", Boolean(result && result.label === "TIN GIẢ"));
    resultCard.classList.toggle("result-neutral", Boolean(result && result.label !== "TIN GIẢ"));

    score.textContent = result ? `${Math.round(confidence)}%` : "—";
    ring.style.strokeDashoffset = result ? (circumference - confidence / 100 * circumference).toFixed(2) : circumference;
    ring.style.stroke = result && result.label === "TIN GIẢ" ? "#c44b46" : "#16866c";
    badge.textContent = result ? result.label : "Chưa có kết quả";
    badge.className = result
      ? (result.label === "TIN GIẢ"
        ? "px-3 py-1 rounded-full bg-secondary-fixed text-on-secondary-fixed font-label-sm text-label-sm"
        : "px-3 py-1 rounded-full bg-tertiary-fixed text-on-tertiary-fixed font-label-sm text-label-sm")
      : "px-3 py-1 rounded-full bg-surface-container-high text-on-surface font-label-sm text-label-sm";
    title.textContent = result ? result.text : "Dán nội dung bài viết để bắt đầu kiểm chứng";

    renderEvidence(result);
    byId("source-cross-reference").classList.toggle("hidden", !result);
    byId("bar-fact").style.width = `${pReal}%`;
    byId("bar-bias").style.width = `${pFake}%`;
    byId("val-fact").textContent = `${pReal.toFixed(1)}%`;
    byId("val-bias").textContent = `${pFake.toFixed(1)}%`;
    byId("bias-label").textContent = result ? "Xác suất dự đoán của mô hình" : "Chờ nội dung kiểm tra";

    const terms = byId("live-terms");
    terms.replaceChildren();
    if (result && result.terms && result.terms.length) {
      result.terms.slice(0, 5).forEach((item) => {
        const chip = document.createElement("span");
        chip.className = "rounded-full bg-surface-container-low px-2.5 py-1 text-xs text-on-surface-variant";
        chip.textContent = `${item.term} ${item.score > 0 ? "+" : ""}${item.score}`;
        terms.appendChild(chip);
      });
    } else {
      const empty = document.createElement("span");
      empty.className = "text-sm text-on-surface-variant";
      empty.textContent = "Từ khóa tác động sẽ hiện sau khi phân tích.";
      terms.appendChild(empty);
    }
  }

  function renderEvidence(result) {
    const section = byId("evidence-section");
    const article = byId("evidence-article");
    const rows = byId("evidence-rows");
    article.replaceChildren();
    rows.replaceChildren();
    section.classList.toggle("hidden", !result);
    if (!result) return;

    const text = String(result.text || "");
    let evidence = Array.isArray(result.evidence) ? result.evidence : [];
    // Older API processes may still return only the original `terms` field.
    // Build the same highlights in the browser so results work before restart.
    if (!evidence.length && Array.isArray(result.terms)) {
      evidence = result.terms.map((item) => {
        const term = String(item.term || "");
        const escaped = term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
        const pattern = escaped ? new RegExp(`(?<![A-Za-z0-9_])${escaped}(?![A-Za-z0-9_])`, "gi") : null;
        return {
          ...item,
          direction: Number(item.score) > 0 ? "fake" : Number(item.score) < 0 ? "real" : "neutral",
          matches: pattern ? Array.from(text.matchAll(pattern), (match) => ({
            start: match.index, end: match.index + match[0].length
          })) : []
        };
      });
    }
    const spans = evidence.flatMap((item) => (item.matches || []).map((match) => ({
      start: Number(match.start), end: Number(match.end), item
    }))).filter((match) => Number.isInteger(match.start) && Number.isInteger(match.end)
      && match.start >= 0 && match.end > match.start && match.end <= text.length)
      .sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));

    let cursor = 0;
    spans.forEach((match) => {
      if (match.start < cursor) return;
      article.append(document.createTextNode(text.slice(cursor, match.start)));
      const mark = document.createElement("mark");
      mark.className = `evidence-mark evidence-${match.item.direction || "neutral"}`;
      mark.textContent = text.slice(match.start, match.end);
      mark.title = match.item.direction === "fake"
        ? "Tín hiệu nghiêng về dự đoán tin giả"
        : match.item.direction === "real" ? "Tín hiệu nghiêng về dự đoán tin thật" : "Tín hiệu trung tính";
      article.append(mark);
      cursor = match.end;
    });
    article.append(document.createTextNode(text.slice(cursor)));
    if (!spans.length) {
      const note = document.createElement("span");
      note.className = "evidence-no-match";
      note.textContent = "Không tìm thấy cụm từ tác động trong nguyên văn. Bảng bên dưới vẫn hiển thị đặc trưng đã dùng.";
      article.append(note);
    }

    evidence.forEach((item) => {
      const row = document.createElement("tr");
      const term = document.createElement("th");
      term.scope = "row";
      term.textContent = item.term;
      const weight = document.createElement("td");
      weight.textContent = `${item.score > 0 ? "+" : ""}${item.score}`;
      const direction = document.createElement("td");
      const badge = document.createElement("span");
      badge.className = `evidence-badge evidence-${item.direction || "neutral"}`;
      badge.textContent = item.direction === "fake" ? "Nghiêng về tin giả"
        : item.direction === "real" ? "Nghiêng về tin thật" : "Trung tính";
      direction.appendChild(badge);
      row.append(term, weight, direction);
      rows.appendChild(row);
    });
    if (!evidence.length) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.colSpan = 3;
      cell.textContent = "Mô hình chưa cung cấp được đặc trưng từ ngữ cho nội dung này.";
      row.appendChild(cell);
      rows.appendChild(row);
    }
  }

  function renderHistory() {
    const list = byId("recent-list");
    const clearButton = byId("clear-history");
    const toolbar = byId("history-selection-toolbar");
    const deleteButton = byId("delete-selected-history");
    toolbar.classList.toggle("hidden", !historyDeleteMode);
    clearButton.textContent = historyDeleteMode ? "Đang chọn mục" : "Xóa lịch sử";
    byId("history-selection-count").textContent = `Đã chọn ${selectedHistory.size} mục`;
    deleteButton.disabled = selectedHistory.size === 0;
    list.replaceChildren();
    if (!historyItems.length) {
      const empty = document.createElement("p");
      empty.className = "history-empty-state col-span-full rounded-xl border border-outline-variant bg-surface-container-lowest p-6 text-on-surface-variant";
      empty.textContent = "Chưa có bài viết nào được kiểm tra trên trình duyệt này.";
      list.appendChild(empty);
      return;
    }
    historyItems.forEach((item, index) => {
      const card = document.createElement("article");
      card.setAttribute("role", "button");
      card.tabIndex = 0;
      card.setAttribute("aria-pressed", String(selectedHistory.has(index)));
      card.className = `history-card rounded-xl bg-surface-container-lowest p-space-lg text-left shadow-sm transition-all hover:-translate-y-1 hover:shadow-md${historyDeleteMode ? " is-selectable" : ""}${selectedHistory.has(index) ? " is-selected" : ""}`;
      const selectIndicator = document.createElement("span");
      selectIndicator.className = "history-select-indicator";
      selectIndicator.setAttribute("aria-hidden", "true");
      card.addEventListener("click", () => {
        if (historyDeleteMode) {
          selectedHistory.has(index) ? selectedHistory.delete(index) : selectedHistory.add(index);
          renderHistory();
        } else {
          updateResult(item);
        }
      });
      card.addEventListener("keydown", (event) => {
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          card.click();
        }
      });

      const label = document.createElement("span");
      label.className = item.label === "TIN GIẢ"
        ? "inline-flex rounded-full bg-secondary-fixed px-3 py-1 text-xs font-semibold text-on-secondary-fixed"
        : "inline-flex rounded-full bg-tertiary-fixed px-3 py-1 text-xs font-semibold text-on-tertiary-fixed";
      label.textContent = item.label;
      const time = document.createElement("span");
      time.className = "ml-2 text-xs text-on-surface-variant";
      time.textContent = `${item.topic || "Khác"} · ${item.time}`;
      const headline = document.createElement("p");
      headline.className = "mt-3 line-clamp-3 text-sm font-medium text-on-surface";
      headline.textContent = item.text;
      const probability = document.createElement("p");
      probability.className = "mt-3 text-xs text-on-surface-variant";
      probability.textContent = `Tin thật ${item.p_real}% · Tin giả ${item.p_fake}% · Độ tin cậy ${item.confidence}%`;
      const cardHeader = document.createElement("div");
      cardHeader.className = "history-card-header";
      const resultMeta = document.createElement("div");
      resultMeta.className = "history-result-meta";
      resultMeta.append(label, time);
      cardHeader.append(selectIndicator, resultMeta);
      card.append(cardHeader, headline, probability);
      card.dataset.index = String(index);
      list.appendChild(card);
    });
  }

  async function analyze() {
    showError("");
    if (!input.value.trim()) {
      updateResult(null);
      showError("Vui lòng dán nội dung bài báo trước khi kiểm chứng.");
      input.focus();
      return;
    }
    button.disabled = true;
    const buttonLabel = button.querySelector("span");
    const oldLabel = buttonLabel ? buttonLabel.textContent : "Kiểm chứng ngay";
    if (buttonLabel) buttonLabel.textContent = "Đang phân tích…";
    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: input.value,
          url: "",
          topic: byId("verify-topic").value,
          threshold: 0.5
        })
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data.detail || "Không thể phân tích bài viết.");
      updateResult(data);
      historyItems.unshift(data);
      historyItems = historyItems.slice(0, 20);
      historyDeleteMode = false;
      selectedHistory.clear();
      localStorage.setItem(historyKey, JSON.stringify(historyItems));
      renderHistory();
      document.querySelector("#verify-section")?.scrollIntoView({ behavior: "smooth", block: "start" });
    } catch (error) {
      showError(error.message || "Không thể kết nối máy chủ. Hãy thử lại.");
    } finally {
      button.disabled = false;
      if (buttonLabel) buttonLabel.textContent = oldLabel;
    }
  }

  document.querySelectorAll(".sample-tag").forEach((tag) => {
    tag.addEventListener("click", () => {
      const sample = samples[tag.dataset.sample];
      if (!sample) return;
      input.value = sample[0];
      byId("verify-topic").value = sample[1];
      renderTopicSuggestions();
      input.focus();
    });
  });

  function openFeature(action) {
    const targets = {
      input: [byId("verify-section"), input],
      terms: [byId("live-terms"), byId("live-terms")],
      history: [byId("recent-section"), byId("recent-list")]
    };
    const [section, focusTarget] = targets[action] || [];
    if (!section) return;
    section.scrollIntoView({ behavior: "smooth", block: "center" });
    window.setTimeout(() => focusTarget?.focus({ preventScroll: true }), 280);
  }

  document.querySelectorAll("[data-feature-action]").forEach((card) => {
    card.addEventListener("click", () => openFeature(card.dataset.featureAction));
    card.addEventListener("keydown", (event) => {
      if (event.key === "Enter" || event.key === " ") {
        event.preventDefault();
        openFeature(card.dataset.featureAction);
      }
    });
  });

  button.addEventListener("click", analyze);
  input.addEventListener("input", () => {
    if (!input.value.trim()) updateResult(null);
    else showError("");
  });
  input.addEventListener("keydown", (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") analyze();
  });
  byId("clear-history").addEventListener("click", () => {
    if (!historyItems.length) return;
    historyDeleteMode = true;
    selectedHistory.clear();
    renderHistory();
  });
  byId("delete-selected-history").addEventListener("click", () => {
    if (!selectedHistory.size) return;
    historyItems = historyItems.filter((_, index) => !selectedHistory.has(index));
    localStorage.setItem(historyKey, JSON.stringify(historyItems));
    historyDeleteMode = false;
    selectedHistory.clear();
    renderHistory();
    updateResult(historyItems[0] || null);
  });
  byId("cancel-history-selection").addEventListener("click", () => {
    historyDeleteMode = false;
    selectedHistory.clear();
    renderHistory();
  });
  document.querySelectorAll('a[href="#verify-section"]').forEach((link) => {
    link.addEventListener("click", () => setTimeout(() => input.focus(), 250));
  });

  renderHistory();
  updateResult(null);
  if ("IntersectionObserver" in window) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -40px 0px" });
    document.querySelectorAll(".reveal-on-scroll").forEach((element) => observer.observe(element));
  } else {
    document.querySelectorAll(".reveal-on-scroll").forEach((element) => element.classList.add("is-visible"));
  }
})();
