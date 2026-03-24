// 데이터 로더 유틸
const DataLoader = (() => {
  // 문서 기준 상대 경로 (file:// / Live Server 모두 대응)
  const DATA_PREFIX = './data';

  // JSON 데이터 로드
  async function loadPosts() {
    try {
      const response = await fetch(`${DATA_PREFIX}/posts.json`);
      if (!response.ok) throw new Error('Failed to load posts');
      const data = await response.json();
      return data.posts || [];
    } catch (error) {
      console.error('Error loading posts:', error);
      return [];
    }
  }

  // ID로 게시글 조회
  async function getPostById(id) {
    if (id == null || id === '') return undefined;
    const posts = await loadPosts();
    const num = parseInt(id, 10);
    if (Number.isNaN(num)) return undefined;
    return posts.find(post => post.id === num);
  }

  // 검색어로 필터링
  async function searchPosts(keyword = '', status = '전체') {
    let posts = await loadPosts();

    if (keyword) {
      const lowerKeyword = keyword.toLowerCase();
      posts = posts.filter(post =>
        post.title.toLowerCase().includes(lowerKeyword) ||
        post.content.toLowerCase().includes(lowerKeyword)
      );
    }

    if (status !== '전체') {
      posts = posts.filter(post => post.category === status);
    }

    return posts;
  }

  return {
    loadPosts,
    getPostById,
    searchPosts
  };
})();

// DOM 렌더링 유틸
const Renderer = (() => {
  // 목록 테이블 렌더링
  function renderPostsList(posts, containerId = 'posts-table') {
    const table = document.getElementById(containerId);
    if (!table) return;

    // tbody 생성
    let tbody = table.querySelector('tbody');
    if (!tbody) {
      tbody = document.createElement('tbody');
      table.appendChild(tbody);
    }

    tbody.innerHTML = '';

    posts.forEach(post => {
      const row = document.createElement('tr');
      row.className = 'border-t border-slate-200 hover:bg-slate-50';
      row.innerHTML = `
        <td class="px-4 py-3 text-left">
          <a href="./crud-detail.html?id=${post.id}" class="text-cyan-500 hover:underline font-medium">
            ${post.title}
          </a>
        </td>
        <td class="px-4 py-3 text-center">
          <span class="rounded bg-cyan-500/20 px-2 py-1 text-xs text-slate-700">
            ${post.category}
          </span>
        </td>
        <td class="px-4 py-3 text-center">${post.department}</td>
        <td class="px-4 py-3 text-right text-slate-500">${post.publishedDate}</td>
      `;
      tbody.appendChild(row);
    });
  }

  // 게시글 상세 렌더링
  function renderPostDetail(post) {
    if (!post) {
      document.body.innerHTML = '<div class="text-center py-8">게시글을 찾을 수 없습니다.</div>';
      return;
    }

    // 제목, 분류, 담당부서, 게시일
    const titleEl = document.querySelector('[data-field="title"]') || 
                    document.evaluate("//dd[preceding-sibling::dt[text()='제목']]", document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
    const categoryEl = document.querySelector('[data-field="category"]') ||
                       document.evaluate("//dd[preceding-sibling::dt[text()='분류']]", document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
    const departmentEl = document.querySelector('[data-field="department"]') ||
                         document.evaluate("//dd[preceding-sibling::dt[text()='담당부서']]", document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;
    const dateEl = document.querySelector('[data-field="publishedDate"]') ||
                   document.evaluate("//dd[preceding-sibling::dt[text()='게시일']]", document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null).singleNodeValue;

    // 데이터 바인딩
    if (titleEl) titleEl.textContent = post.title;
    if (categoryEl) {
      categoryEl.innerHTML = `<span class="rounded bg-cyan-500/20 px-2 py-1 text-xs">${post.category}</span>`;
    }
    if (departmentEl) departmentEl.textContent = post.department;
    if (dateEl) dateEl.textContent = post.publishedDate;

    // 본문
    const contentEl = document.querySelector('article');
    if (contentEl) contentEl.textContent = post.content;

    // 첨부파일
    renderAttachments(post.attachments);
  }

  // 첨부파일 렌더링
  function renderAttachments(attachments) {
    const filesList = document.querySelector('section ul');
    if (!filesList) return;

    const fileCount = document.querySelector('span [class*="bg-cyan"]')?.parentElement;
    if (fileCount) {
      fileCount.innerHTML = `<span class="rounded-full bg-cyan-500/20 px-2 py-1 text-xs">${attachments.length}개</span>`;
    }

    filesList.innerHTML = '';

    if (attachments.length === 0) {
      filesList.innerHTML = '<li class="px-3 py-3 text-slate-500 text-sm">첨부파일이 없습니다.</li>';
      return;
    }

    attachments.forEach(file => {
      const li = document.createElement('li');
      li.className = 'flex items-center justify-between px-3 py-3 border-t border-slate-200';
      if (attachments.indexOf(file) === 0) li.className = 'flex items-center justify-between px-3 py-3';
      li.innerHTML = `
        <div>
          <a href="#" class="text-cyan-500 hover:underline">${file.name}</a>
          <p class="text-xs text-slate-500">${file.type} · ${file.size}</p>
        </div>
        <button type="button" class="rounded-md border border-slate-300 px-3 py-1.5 text-xs hover:bg-slate-100">다운로드</button>
      `;
      filesList.appendChild(li);
    });
  }

  return {
    renderPostsList,
    renderPostDetail,
    renderAttachments
  };
})();
