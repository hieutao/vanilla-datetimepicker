/**
 * Vanilla DateTimePicker
 */

(function (root, factory) {
    if (typeof define === 'function' && define.amd) {
        define([], factory);
    } else if (typeof module === 'object' && module.exports) {
        module.exports = factory();
    } else {
        root.DateTimePicker = factory();
    }
}(typeof self !== 'undefined' ? self : this, function () {

    const DateUtils = {
        locales: {
            en: {
                days: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
                daysShort: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
                daysMin: ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"],
                months: ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"],
                monthsShort: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
                today: "Today",
                clear: "Clear",
                format: "yyyy-MM-dd HH:mm"
            },
            vi: {
                days: ["Chủ nhật", "Thứ hai", "Thứ ba", "Thứ tư", "Thứ năm", "Thứ sáu", "Thứ bảy"],
                daysShort: ["CN", "T2", "T3", "T4", "T5", "T6", "T7"],
                daysMin: ["CN", "T2", "T3", "T4", "T5", "T6", "T7"],
                months: ["Tháng 1", "Tháng 2", "Tháng 3", "Tháng 4", "Tháng 5", "Tháng 6", "Tháng 7", "Tháng 8", "Tháng 9", "Tháng 10", "Tháng 11", "Tháng 12"],
                monthsShort: ["Th1", "Th2", "Th3", "Th4", "Th5", "Th6", "Th7", "Th8", "Th9", "Th10", "Th11", "Th12"],
                today: "Hôm nay",
                clear: "Xóa",
                format: "HH:mm dd/MM/yyyy"
            }
        },

        getLocale(lang) {
            return this.locales[lang] || this.locales['en'];
        },

        isLeapYear(year) {
            return ((year % 4 === 0) && (year % 100 !== 0)) || (year % 400 === 0);
        },

        getDaysInMonth(year, month) {
            return [31, (this.isLeapYear(year) ? 29 : 28), 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month];
        },

        parseDate(dateStr, format) {
            if (!dateStr) return new Date();
            if (dateStr instanceof Date) return dateStr;

            const parts = dateStr.match(/(\d+)/g);
            if (!parts || parts.length === 0) return new Date();

            const fmtParts = format.match(/(yyyy|yy|MM|M|dd|d|HH|H|hh|h|mm|m|ss|s)/g);
            if (!fmtParts || fmtParts.length === 0) return new Date();

            const val = {
                yyyy: new Date().getFullYear(),
                MM: new Date().getMonth() + 1,
                dd: new Date().getDate(),
                HH: 0,
                mm: 0,
                ss: 0
            };

            for (let i = 0; i < fmtParts.length; i++) {
                if (i < parts.length) {
                    val[fmtParts[i]] = parseInt(parts[i], 10);
                }
            }

            if (val.yy) val.yyyy = 2000 + val.yy;

            const month = val.MM || val.M;
            const hour = val.HH || val.H || val.hh || val.h;
            const minute = val.mm || val.m;
            const second = val.ss || val.s;

            return new Date(val.yyyy, month - 1, val.dd || val.d, hour, minute, second);
        },

        formatDate(date, format) {
            const pad = (n) => (n < 10 ? '0' + n : n);

            const map = {
                yyyy: date.getFullYear(),
                yy: date.getFullYear().toString().substring(2),
                MM: pad(date.getMonth() + 1),
                M: date.getMonth() + 1,
                dd: pad(date.getDate()),
                d: date.getDate(),
                HH: pad(date.getHours()),
                H: date.getHours(),
                mm: pad(date.getMinutes()),
                m: date.getMinutes(),
                ss: pad(date.getSeconds()),
                s: date.getSeconds()
            };

            return format.replace(/(yyyy|yy|MM|M|dd|d|HH|H|mm|m|ss|s)/g, (matched) => map[matched]);
        }
    };

    class DateTimePicker {
        constructor(element, options = {}) {
            this.element = typeof element === 'string' ? document.querySelector(element) : element;
            if (!this.element) throw new Error('Element not found');

            const locale = options.locale || 'en';
            const defaultFormat = DateUtils.locales[locale] ? DateUtils.locales[locale].format : 'yyyy-MM-dd HH:mm';

            this.options = {
                format: defaultFormat,
                weekStart: 1,
                startDate: -Infinity,
                endDate: Infinity,
                initialDate: null,
                autoclose: true,
                locale: 'en',
                enableTime: true,
                minuteStep: 5,
                ...options
            };

            this.localeData = DateUtils.getLocale(this.options.locale);

            // Parse min/max dates
            if (typeof this.options.startDate === 'string') {
                this.options.startDate = DateUtils.parseDate(this.options.startDate, this.options.format);
            }
            if (typeof this.options.endDate === 'string') {
                this.options.endDate = DateUtils.parseDate(this.options.endDate, this.options.format);
            }

            this.date = new Date();
            this.viewDate = new Date();
            this.viewMode = 'days';
            this.isVisible = false;

            this._initInitialDate();
            this._determineMinView();
            this._init();
        }

        _initInitialDate() {
            if (this.options.initialDate) {
                let initial = this.options.initialDate;
                if (typeof initial === 'string') {
                    initial = DateUtils.parseDate(initial, this.options.format);
                } else {
                    initial = new Date(initial);
                }
                if (!isNaN(initial.getTime())) {
                    this.viewDate = new Date(initial);
                }
            }
        }

        _determineMinView() {
            this.minView = 'days';
            if (this.options.enableTime) {
                if (/[Hh]/.test(this.options.format)) this.minView = 'hours';
                if (/m/.test(this.options.format)) this.minView = 'minutes';
            }
        }

        _init() {
            this._buildTemplate();
            this._attachEvents();
        }

        _buildTemplate() {
            this.picker = document.createElement('div');
            this.picker.className = 'datetimepicker';

            this.picker.innerHTML = `
                <div class="datetimepicker-head">
                    <span class="prev">&lsaquo;</span>
                    <span class="switch"></span>
                    <span class="next">&rsaquo;</span>
                </div>
                <div class="datetimepicker-body"></div>
            `;

            this.head = this.picker.querySelector('.datetimepicker-head');
            this.body = this.picker.querySelector('.datetimepicker-body');

            this.prevBtn = this.head.querySelector('.prev');
            this.nextBtn = this.head.querySelector('.next');
            this.switchBtn = this.head.querySelector('.switch');

            document.body.appendChild(this.picker);
            this.picker.style.display = 'none';
        }

        _attachEvents() {
            // Input focus/click
            if (this.element.tagName === 'INPUT') {
                this.element.addEventListener('focus', () => this.show());
                this.element.addEventListener('click', (e) => e.stopPropagation());
            } else {
                this.element.addEventListener('click', (e) => { e.stopPropagation(); this.show(); });
            }

            // Outside click
            document.addEventListener('click', (e) => {
                if (this.isVisible && !this.picker.contains(e.target) && e.target !== this.element) {
                    this.hide();
                }
            });

            // Navigation
            this.prevBtn.addEventListener('click', (e) => { e.stopPropagation(); this.move(-1); });
            this.nextBtn.addEventListener('click', (e) => { e.stopPropagation(); this.move(1); });
            this.switchBtn.addEventListener('click', (e) => { e.stopPropagation(); this.toggleView(); });

            // Body clicks delegation
            this.body.addEventListener('click', (e) => {
                e.stopPropagation();
                if (e.target.classList.contains('disabled')) return;
                this._handleSelection(e.target);
            });
        }

        _handleSelection(target) {
            const handlers = {
                'days': () => {
                    if (target.classList.contains('day')) {
                        const day = parseInt(target.textContent);
                        const month = this.viewDate.getMonth();
                        const year = this.viewDate.getFullYear();
                        let selectedDate = new Date(year, month, day);

                        if (target.classList.contains('old')) selectedDate.setMonth(month - 1);
                        if (target.classList.contains('new')) selectedDate.setMonth(month + 1);

                        selectedDate.setHours(this.viewDate.getHours(), this.viewDate.getMinutes(), 0);

                        this.viewDate = selectedDate;
                        this.setDate(selectedDate, { autoClose: this.minView === 'days' });

                        if (this.minView !== 'days') {
                            this.viewMode = 'hours';
                            this.update();
                        }
                    }
                },
                'months': () => {
                    if (target.classList.contains('month')) {
                        const monthIndex = this.localeData.monthsShort.indexOf(target.textContent);
                        if (monthIndex !== -1) {
                            this.viewDate.setMonth(monthIndex);
                            this.viewMode = 'days';
                            this.update();
                        }
                    }
                },
                'years': () => {
                    if (target.classList.contains('year')) {
                        const year = parseInt(target.textContent);
                        this.viewDate.setFullYear(year);
                        this.viewMode = 'months';
                        this.update();
                    }
                },
                'hours': () => {
                    if (target.classList.contains('hour')) {
                        const hour = parseInt(target.textContent);
                        this.viewDate.setHours(hour);
                        this.setDate(this.viewDate, { autoClose: this.minView === 'hours' });

                        if (this.minView !== 'hours') {
                            this.viewMode = 'minutes';
                            this.update();
                        }
                    }
                },
                'minutes': () => {
                    if (target.classList.contains('minute')) {
                        const minute = parseInt(target.textContent.split(':')[1]);
                        this.viewDate.setMinutes(minute);
                        this.setDate(this.viewDate, { autoClose: true });
                    }
                }
            };

            if (handlers[this.viewMode]) handlers[this.viewMode]();
        }

        move(dir) {
            const steps = {
                'days': () => this.viewDate.setMonth(this.viewDate.getMonth() + dir),
                'months': () => this.viewDate.setFullYear(this.viewDate.getFullYear() + dir),
                'years': () => this.viewDate.setFullYear(this.viewDate.getFullYear() + (dir * 10)),
                'hours': () => this.viewDate.setDate(this.viewDate.getDate() + dir),
                'minutes': () => this.viewDate.setHours(this.viewDate.getHours() + dir)
            };
            if (steps[this.viewMode]) steps[this.viewMode]();
            this.update();
        }

        toggleView() {
            const map = {
                'days': 'months',
                'months': 'years',
                'minutes': 'hours',
                'hours': 'days'
            };
            if (map[this.viewMode]) {
                this.viewMode = map[this.viewMode];
                this.update();
            }
        }

        show() {
            if (this.element.tagName === 'INPUT' && this.element.value) {
                const parsed = DateUtils.parseDate(this.element.value, this.options.format);
                if (!isNaN(parsed.getTime())) {
                    this.date = new Date(parsed);
                    this.viewDate = new Date(parsed);
                }
            }
            this.viewMode = 'days';
            this.isVisible = true;
            this.picker.style.display = 'block';
            this.place();
            this.update();
        }

        hide() {
            this.isVisible = false;
            this.picker.style.display = 'none';
        }

        place() {
            const rect = this.element.getBoundingClientRect();
            this.picker.style.top = `${rect.bottom + window.scrollY + 2}px`;
            this.picker.style.left = `${rect.left + window.scrollX}px`;
        }

        setDate(date, opts = {}) {
            this.date = new Date(date);
            const options = { autoClose: false, ...opts };

            if (options.autoClose) {
                const formatted = DateUtils.formatDate(this.date, this.options.format);
                if (this.element.tagName === 'INPUT') {
                    this.element.value = formatted;
                    this.element.dispatchEvent(new CustomEvent('changeDate', { detail: { date: this.date } }));
                }
            }

            this.update();

            if (this.options.autoclose && options.autoClose) {
                this.hide();
            }
        }

        update() {
            const renderers = {
                'days': this._renderDays,
                'months': this._renderMonths,
                'years': this._renderYears,
                'hours': this._renderHours,
                'minutes': this._renderMinutes
            };
            if (renderers[this.viewMode]) renderers[this.viewMode].call(this);
        }

        _renderDays() {
            const year = this.viewDate.getFullYear();
            const month = this.viewDate.getMonth();

            this.switchBtn.textContent = `${this.localeData.months[month]} ${year}`;
            this.switchBtn.style.display = 'block';
            this.switchBtn.style.pointerEvents = 'auto';

            const firstDayOfMonth = new Date(year, month, 1);
            let dayOfWeek = firstDayOfMonth.getDay() - this.options.weekStart;
            if (dayOfWeek < 0) dayOfWeek += 7;

            const daysInMonth = DateUtils.getDaysInMonth(year, month);

            const prevMonth = month === 0 ? 11 : month - 1;
            const prevYear = month === 0 ? year - 1 : year;
            const daysInPrevMonth = DateUtils.getDaysInMonth(prevYear, prevMonth);

            let html = '<table class="table-condensed"><thead><tr>';

            // Header
            for (let i = 0; i < 7; i++) {
                const dayIndex = (this.options.weekStart + i) % 7;
                html += `<th class="dow">${this.localeData.daysMin[dayIndex]}</th>`;
            }
            html += '</tr></thead><tbody><tr>';

            // Previous Month
            for (let i = 0; i < dayOfWeek; i++) {
                const day = daysInPrevMonth - dayOfWeek + i + 1;
                const date = new Date(prevYear, prevMonth, day);
                html += `<td class="${this._getDayClasses(date, 'old')}">${day}</td>`;
            }

            // Current Month
            for (let i = 1; i <= daysInMonth; i++) {
                if ((i + dayOfWeek - 1) % 7 === 0 && (i + dayOfWeek - 1) !== 0) html += '</tr><tr>';
                const date = new Date(year, month, i);
                html += `<td class="${this._getDayClasses(date, '')}">${i}</td>`;
            }

            // Next Month
            const remaining = 42 - (dayOfWeek + daysInMonth);
            for (let i = 1; i <= remaining; i++) {
                if ((daysInMonth + dayOfWeek + i - 1) % 7 === 0) html += '</tr><tr>';
                const date = new Date(month === 11 ? year + 1 : year, month === 11 ? 0 : month + 1, i);
                html += `<td class="${this._getDayClasses(date, 'new')}">${i}</td>`;
            }

            html += '</tr></tbody></table>';
            this.body.innerHTML = html;
        }

        _getDayClasses(date, state) {
            let classes = ['day'];
            if (state) classes.push(state);

            const isSameDate = (d1, d2) => d1.getDate() === d2.getDate() && d1.getMonth() === d2.getMonth() && d1.getFullYear() === d2.getFullYear();

            if (this.date && isSameDate(this.date, date)) classes.push('active');
            if (isSameDate(new Date(), date)) classes.push('today');

            if (this.options.startDate !== -Infinity) {
                const start = new Date(this.options.startDate);
                start.setHours(0, 0, 0, 0);
                if (date < start) classes.push('disabled');
            }
            if (this.options.endDate !== Infinity) {
                const end = new Date(this.options.endDate);
                end.setHours(23, 59, 59, 999);
                if (date > end) classes.push('disabled');
            }
            return classes.join(' ');
        }

        _renderMonths() {
            const year = this.viewDate.getFullYear();
            this.switchBtn.textContent = year;

            let html = '<div class="datetimepicker-months">';
            for (let i = 0; i < 12; i++) {
                let classes = 'month';
                if (this.date && this.date.getMonth() === i && this.date.getFullYear() === year) classes += ' active';

                // Check bounds (simplified check on month start/end)
                const monthDateStart = new Date(year, i, 1);
                const monthDateEnd = new Date(year, i + 1, 0, 23, 59, 59);

                if (this.options.startDate !== -Infinity && monthDateEnd < this.options.startDate) classes += ' disabled';
                if (this.options.endDate !== Infinity && monthDateStart > this.options.endDate) classes += ' disabled';

                html += `<span class="${classes}">${this.localeData.monthsShort[i]}</span>`;
            }
            html += '</div>';
            this.body.innerHTML = html;
        }

        _renderYears() {
            const year = this.viewDate.getFullYear();
            const startYear = year - year % 10;
            const endYear = startYear + 9;

            this.switchBtn.textContent = `${startYear}-${endYear}`;
            let html = '<div class="datetimepicker-years">';

            const prevYear = startYear - 1;
            html += `<span class="year old${this._checkYearDisabled(prevYear) ? ' disabled' : ''}">${prevYear}</span>`;

            for (let i = startYear; i <= endYear; i++) {
                let classes = 'year';
                if (this.date && this.date.getFullYear() === i) classes += ' active';
                if (this._checkYearDisabled(i)) classes += ' disabled';
                html += `<span class="${classes}">${i}</span>`;
            }

            const nextYear = endYear + 1;
            html += `<span class="year new${this._checkYearDisabled(nextYear) ? ' disabled' : ''}">${nextYear}</span>`;
            html += '</div>';
            this.body.innerHTML = html;
        }

        _checkYearDisabled(year) {
            const start = new Date(year, 0, 1);
            const end = new Date(year, 11, 31, 23, 59, 59);
            if (this.options.startDate !== -Infinity && end < this.options.startDate) return true;
            if (this.options.endDate !== Infinity && start > this.options.endDate) return true;
            return false;
        }

        _renderHours() {
            const year = this.viewDate.getFullYear();
            const month = this.viewDate.getMonth();
            const day = this.viewDate.getDate();

            this.switchBtn.textContent = `${day} ${this.localeData.months[month]} ${year}`;

            let html = '<div class="datetimepicker-hours">';
            for (let i = 0; i < 24; i++) {
                let classes = 'hour';
                if (this.date && this.date.getHours() === i && this.date.getDate() === day) classes += ' active';

                const date = new Date(year, month, day, i);
                if (this.options.startDate !== -Infinity && date < this.options.startDate) classes += ' disabled';
                if (this.options.endDate !== Infinity && date > this.options.endDate) classes += ' disabled';

                html += `<span class="${classes}">${i}:00</span>`;
            }
            html += '</div>';
            this.body.innerHTML = html;
        }

        _renderMinutes() {
            const year = this.viewDate.getFullYear();
            const month = this.viewDate.getMonth();
            const day = this.viewDate.getDate();
            const hour = this.viewDate.getHours();

            this.switchBtn.textContent = `${day} ${this.localeData.months[month]} ${year} ${hour}:00`;

            let html = '<div class="datetimepicker-minutes">';
            for (let i = 0; i < 60; i += (this.options.minuteStep || 5)) {
                let classes = 'minute';
                if (this.date && this.date.getMinutes() === i && this.date.getHours() === hour) classes += ' active';

                const date = new Date(year, month, day, hour, i);
                if (this.options.startDate !== -Infinity && date < this.options.startDate) classes += ' disabled';
                if (this.options.endDate !== Infinity && date > this.options.endDate) classes += ' disabled';

                html += `<span class="${classes}">${hour < 10 ? '0' + hour : hour}:${i < 10 ? '0' + i : i}</span>`;
            }
            html += '</div>';
            this.body.innerHTML = html;
        }
    }

    return DateTimePicker;

}));
