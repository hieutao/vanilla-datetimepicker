# Vanilla DateTimePicker

A simple, dependency-free Date Time Picker written in Vanilla JavaScript (no jQuery or Bootstrap required).

## Features

*   **Dependency-free:** Lightweight and standalone.
*   **Multi-language:** Built-in support for English (`en`) and Vietnamese (`vi`).
*   **Date & Time Selection:** Supports selecting date, month, year, hour, and minute.
*   **Custom Format:** customizable date/time display format (e.g., `yyyy-MM-dd HH:mm`).
*   **Time Limits:** Supports `startDate` and `endDate` restrictions.
*   **Initial Date:** Option to set a default date when opening.
*   **Autoclose:** Automatically closes the picker after selection.

## Screenshots

<div style="display: flex; gap: 10px; flex-wrap: wrap; justify-content: center;">
    <img src="screenshots/calendar.png" alt="Calendar View" style="max-width: 100%; height: auto; width: 250px; border: 1px solid #ddd; border-radius: 4px;"/>
    <img src="screenshots/hours.png" alt="Hours View" style="max-width: 100%; height: auto; width: 250px; border: 1px solid #ddd; border-radius: 4px;"/>
    <img src="screenshots/minutes.png" alt="Minutes View" style="max-width: 100%; height: auto; width: 250px; border: 1px solid #ddd; border-radius: 4px;"/>
</div>

## Installation

Include the CSS and JS files in your HTML (use `dist/` for production):

```html
<link rel="stylesheet" href="vanilla-datetimepicker.min.css">
<script src="vanilla-datetimepicker.min.js"></script>
```

## Usage

### 1. HTML
Create an input element for the date picker:

```html
<input type="text" id="my-datepicker" placeholder="Select date & time...">
```

### 2. JavaScript
Initialize the DateTimePicker with the input selector:

```javascript
document.addEventListener('DOMContentLoaded', function () {
    var picker = new DateTimePicker('#my-datepicker', {
        // Options (see below)
        locale: 'en',
        format: 'yyyy-MM-dd HH:mm',
        autoclose: true
    });
});
```

### 3. Programmatic Access

You can open the date picker programmatically using the `show()` method:

```javascript
// Assuming 'picker' is your DateTimePicker instance
document.getElementById('open-btn').addEventListener('click', function(e) {
    e.stopPropagation(); // Important: Prevents the click from closing the picker immediately
    picker.show();
});
```

## Options

| Name | Type | Default | Description |
| --- | --- | --- | --- |
| `locale` | `string` | `'en'` | Display language (`'en'` for English, `'vi'` for Vietnamese). |
| `format` | `string` | `'yyyy-MM-dd HH:mm'` | Date/time display format (e.g., `dd/MM/yyyy`). |
| `startDate` | `Date` \| `string` | `-Infinity` | The earliest selectable date. |
| `endDate` | `Date` \| `string` | `Infinity` | The latest selectable date. |
| `initialDate`| `Date` \| `string` | `null` | Default date to show if the input is empty. |
| `enableTime` | `boolean` | `true` | Enable time picker. If `false`, only the date picker is shown. |
| `weekStart` | `number` | `1` | First day of the week (0: Sunday, 1: Monday, ...). |
| `autoclose` | `boolean` | `true` | Automatically close the popup after selection (if time is enabled, closes after selecting minutes). |
| `minuteStep` | `number` | `5` | Minute selection interval step (e.g. 5, 10, 15). |

## Events

Listen for the date change event:

```javascript
var inputElement = document.getElementById('my-datepicker');

inputElement.addEventListener('changeDate', function(e) {
    console.log('Selected date:', e.detail.date);
});
```

## Project Structure

*   `src/`: Source code (`vanilla-datetimepicker.js`, `vanilla-datetimepicker.css`).
*   `index.html`: Demo example page.

## Credits

This project is based on [bootstrap-datetimepicker](https://github.com/smalot/bootstrap-datetimepicker).
