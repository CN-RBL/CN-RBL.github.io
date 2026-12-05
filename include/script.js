/* -*- coding: utf-8 -*- */

/* 回到顶部按钮：根据页面布局选择 #main 或 window 作为滚动容器 */
(function () {
	'use strict';

	function initBackToTop() {
		var main = document.getElementById('main');
		var nav = document.getElementById('topnav');
		var copyright = document.getElementById('copyright');
		if (!main || document.getElementById('back-to-top')) {
			return;
		}

		function syncNavSpacer() {
			var navHeight = nav ? nav.getBoundingClientRect().height : 56;
			var navGap = parseFloat(window.getComputedStyle(document.documentElement).getPropertyValue('--nav-gap')) || 0;
			var copyrightHeight = copyright ? copyright.offsetHeight : 0;
			var viewportHeight = window.visualViewport ? window.visualViewport.height : window.innerHeight;
			if (document.documentElement.style.setProperty) {
				document.documentElement.style.setProperty('--nav-used-height', navHeight + 'px');
				document.documentElement.style.setProperty('--copyright-used-height', copyrightHeight + 'px');
			}
			main.style.maxHeight = Math.max(120, viewportHeight - navHeight - navGap - copyrightHeight - 5) + 'px';
			if (button) {
				var mainRect = main.getBoundingClientRect();
				var rightGutter = window.innerWidth - mainRect.right;
				button.style.right = Math.max(4, rightGutter - button.offsetWidth - 8) + 'px';
				button.style.bottom = Math.max(8, window.innerHeight - mainRect.bottom + 8) + 'px';
			}
		}

		var progress = document.createElement('div');
		progress.id = 'reading-progress';
		progress.setAttribute('role', 'progressbar');
		progress.setAttribute('aria-label', '文章阅读进度');
		progress.setAttribute('aria-valuemin', '0');
		progress.setAttribute('aria-valuemax', '100');
		progress.setAttribute('aria-valuenow', '0');
		progress.hidden = true;
		var progressBar = document.createElement('div');
		progressBar.id = 'reading-progress-bar';
		progress.appendChild(progressBar);
		document.body.appendChild(progress);

		var button = document.createElement('button');
		button.id = 'back-to-top';
		button.type = 'button';
		button.setAttribute('aria-label', '回到顶部');
		button.title = '回到顶部';
		button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 11 7-7 7 7"></path><path d="M12 4v16"></path></svg>';
		document.body.appendChild(button);

		function getScrollTop() {
			return main.scrollTop;
		}

		function updateVisibility() {
			button.classList.toggle('is-visible', getScrollTop() > 160);
			var scrollableHeight = main.scrollHeight - main.clientHeight;
			var isScrollable = scrollableHeight > 1;
			var progressValue = isScrollable
				? Math.min(100, Math.round(main.scrollTop / scrollableHeight * 100))
				: 0;
			progress.hidden = !isScrollable;
			progress.setAttribute('aria-valuenow', String(progressValue));
			progressBar.style.transform = 'scaleX(' + progressValue / 100 + ')';
		}

		button.addEventListener('click', function () {
			// 平滑滚动：现代浏览器使用原生 smooth，不支持时回退为直接置顶
			if (typeof main.scrollTo === 'function') {
				try {
					main.scrollTo({ top: 0, behavior: 'smooth' });
					return;
				} catch (e) { /* 某些旧浏览器传对象会抛错，回退到下面的直接赋值 */ }
			}
			main.scrollTop = 0;
		});

		var framePending = false;
		var requestFrame = window.requestAnimationFrame || function (callback) {
			return window.setTimeout(callback, 16);
		};
		function scheduleVisibilityUpdate() {
			if (framePending) {
				return;
			}
			framePending = true;
			requestFrame(function () {
				framePending = false;
				updateVisibility();
			});
		}

		var scrollbarHideTimer;
		main.addEventListener('scroll', function () {
			main.classList.add('is-scrolling');
			window.clearTimeout(scrollbarHideTimer);
			scrollbarHideTimer = window.setTimeout(function () {
				main.classList.remove('is-scrolling');
			}, 2000);
			scheduleVisibilityUpdate();
		}, { passive: true });
		main.addEventListener('load', scheduleVisibilityUpdate, true);
		window.addEventListener('resize', function () {
			syncNavSpacer();
			scheduleVisibilityUpdate();
		});
		if (typeof ResizeObserver === 'function') {
			var layoutObserver = new ResizeObserver(function () {
				syncNavSpacer();
				scheduleVisibilityUpdate();
			});
			if (nav) {
				layoutObserver.observe(nav);
			}
			if (copyright) {
				layoutObserver.observe(copyright);
			}
			layoutObserver.observe(main);
		}
		if (window.visualViewport) {
			window.visualViewport.addEventListener('resize', function () {
				syncNavSpacer();
				scheduleVisibilityUpdate();
			}, { passive: true });
		}
		syncNavSpacer();
		updateVisibility();
	}

	if (document.readyState === 'loading') {
		document.addEventListener('DOMContentLoaded', initBackToTop);
	} else {
		initBackToTop();
	}
})();

(function () {
	'use strict';

	var originalTitle = document.title;
	var titleTimer;
	var restoreTitleTimer;

	document.addEventListener('visibilitychange', function () {
		window.clearTimeout(titleTimer);
		window.clearTimeout(restoreTitleTimer);
		var isHidden = document.hidden;
		titleTimer = window.setTimeout(function () {
			if (document.hidden !== isHidden) {
				return;
			}

			if (isHidden) {
				document.title = '别走啊！ ' + originalTitle;
				return;
			}

			var welcomeTitle = '欢迎回来！ ' + originalTitle;
			document.title = welcomeTitle;
			restoreTitleTimer = window.setTimeout(function () {
				if (!document.hidden && document.title === welcomeTitle) {
					document.title = originalTitle;
				}
			}, 1000);
		}, 1000);
	});
})();

