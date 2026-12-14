# Particle for Angular by Entake

Particle is a collection of reusable, themeable Angular components and utilities maintained by Entake. Components are standalone and exported from `@entake/particle`.

## Installation and setup

```bash
npm install @entake/particle
```

Import the library stylesheet in the consuming application's global stylesheet:

```css
@import '@entake/particle/particle.css';
```

Import standalone components directly where they are used. Components that implement `ControlValueAccessor` work with both `ngModel` and reactive forms.

```ts
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { DatePickerComponent } from '@entake/particle';

@Component({
  imports: [FormsModule, DatePickerComponent],
  template: `<particle-date-picker [(ngModel)]="date" />`
})
export class ExampleComponent {
  date: Date | null = null;
}
```

The package declares peer dependencies for its integrations, including Font Awesome and Tiptap. Install any peer dependencies reported missing by your package manager when using those features.

## Color picker
### ColorPickerComponent
The color picker component is a simple way to choose/input a color in hexadecimal format. It offers a text input that allows for free entry in hexadecimal format along with a color picker for supported browsers. If the browser does not support the HTML5 color picker, it is replaced with a simple color swatch that acts as a preview of the contents of the text input.
#### Usage
The color picker accepts a hexadecimal color string (three- or six-digit, with an optional leading `#`; input is case-insensitive) through `value` or Angular forms. It implements `ControlValueAccessor`. `colorSelected` emits the selected color; `input` signals text-input changes.
#### Selector: particle-color-picker
#### Inputs
- `value` setter for the internal value of the component
- `disabled` whether the component should be disabled
- `classList` CSS class list to apply to the text input
- `text` labels for the color picker and hex input
#### Outputs
- `input` event emitted on text input, emits the current value of the component
- `colorSelected` event emitted on color picker close or on valid hexadecimal string input from the text input, emits the selected color as a hexadecimal string

## Date picker and calendar
### DatePickerComponent
The date picker component allows the user to enter a date via a text input (in the form of month/day/year) or through a calendar widget.
#### Usage
The date picker accepts a `Date` through `value` or Angular forms and implements `ControlValueAccessor` and form validation. It accepts month/day/year text and browser date input; `dateSelected` emits a selected `Date`, while `input` is a no-payload notification that the text input changed.
#### Selector: particle-date-picker
#### Inputs
- `value` setter for the internal value of the component
- `disabled` whether the component should be disabled
- `dateRange` object in the form of `{ minDate: Date, maxDate: Date}` that acts as the valid selection range for the input/calendar widget. Min date must be less than max date. If min date is not provided, the min date is set to January 1st, {currentYear - 100}. If max date is not provided, the max date is set to December 31st, {current year + 50}.
- `inputId` the ID to assign to the text input
- `ariaLabel` the aria label to assign to the text input
- `inputClassList` CSS class list to apply to the text input
- `calendarButtonClassList` CSS class list to apply to the calendar widget button
- `closeOnSelect` whether to close the calendar after selecting a date (default `true`)
- `placeholder` text input placeholder (default `mm/dd/yyyy`)
- `inputOnly` whether to hide the calendar control
- `htmlDate` whether to use the browser's native date input
- `text` localized labels
#### Outputs
- `input` event emitted on text input
- `dateSelected` event emitted on valid date input/widget date selection, emits the selected date
### CalendarComponent
The calendar component displays a calendar widget with accessibility features such as arrow key navigation of calendar dates.
#### Usage
The calendar accepts a `Date` through its `value` input and emits the chosen date through `selected`. Use `dateRange` to restrict selection; omitted boundaries default to 100 years before and 50 years after the current year.
#### Selector: particle-calendar
#### Inputs
- `value` setter for the internal value of the component
- `dateRange` object in the form of { minDate: Date, maxDate: Date} that acts as the valid selection range for the calendar. Min date must be less than max date. If min date is not provided, the min date is set to January 1st, {currentYear - 100}. If max date is not provided, the max date is set to December 31st, {current year + 50}.
- `showControls` whether to show the calendar controls (default `true`)
- `text` localized calendar labels and day names
#### Outputs
- `selected` event emitted on calendar date selection, emits the selected date
- `closed` event emitted when the user clicks outside the widget, triggers a keyup.escape event or clicks the done button. It is the parent component's responsibility to hide the calendar, the event is merely a signal that action should be taken.

## Dialog
### DialogComponent
The dialog component displays dynamic content within a dialog and supports nested dialogs within that dynamic content.
#### Usage
The dialog renders projected content. Set `object` to a truthy value to open it and clear it to close it; `allowClose` controls the close button and Escape handling. Nested dialogs are managed by `DialogService`.
#### Selector: particle-dialog
#### Inputs
- `object` an input of type `any` where that input becoming truthy will show the dialog and falsy will hide
- `title` the dialog title
- `titleClass` CSS class to apply to the title section of the dialog
- `bodyClass` CSS class to apply to the body section of the dialog
- `showTitle` whether to show the title section of the dialog (default `true`)
- `allowClose` whether to show the dialog close button and enable escape to close (default `true`)
- `height` the height of dialog (can be any valid CSS measurement)
- `width` the width of dialog (can be any valid CSS measurement)
- `borderRadius` CSS border radius (default `0px`)
- `text` localized close/maximize/minimize labels
#### Outputs
- `opened` event emitted on dialog open
- `closed` event emitted on dialog close
- `closeAttempt` event emitted when closing is requested while `allowClose` is false

## Dropdown
### DropdownComponent
The dropdown is a custom select control with keyboard navigation, flat options or option groups, and optional option templates.
#### Usage
The dropdown implements `ControlValueAccessor` for a string or number value. Use `ngModel` or reactive forms, or listen to `changed` for the newly selected value. Flat options and labeled option groups can be mixed; each option has a `value` and `label`, and can optionally specify `disabled` and `dataContext`.
#### Using Dropdown Options
The dropdown supports both flat options or option groups, and the options for a single dropdown can be a mix of the two. A dropdown option has a value (string or number), a label, disabled indicator, and an optional data context object (the data context object is not needed if you're not planning to use templating). Whether data context is passed in or not for an option, each option internally will have a data context object which will minimally contain the option's label (inserted into the `$implicit` property if not already taken, or the `label` property if `$implicit` is already present in the object). Dropdown option groups contain a group label, and an array of dropdown options.
#### Using Dropdown Option Templating
Dropdown option templating relies on Angular's `ng-template` syntax. To provide an option template to the dropdown, you simply define a `ng-template` as the content of the dropdown. If you do not wish to use templating, pass nothing into the content between the dropdown tags. To display data from an option's data context within the option template, you use Angular's `ng-template` `let-var` syntax. This allows you to define variables within the option template that will then be filled by the corresponding property in an option's data context. As mentioned in the previous section, the option's label is automatically added to each option's data context, so to display the label in the template, you can just define a variable without a value, and it will be filled by the `$implicit` entry. Here's an example of how a typical use case of the dropdown with templating would look:

```html
  <particle-dropdown [options]="[
                    { value: 'red', label: 'Red', dataContext: { 'colorClass': 'bg_red' } },
                    { value: 'green', label: 'Green', disabled: true, dataContext: { 'colorClass': 'bg_green' } },
                    { value: 'blue', label: 'Blue', dataContext: { 'colorClass': 'bg_blue' } },
                    { groupLabel: 'Purple Values', options: [
                        { value: 'darkPurple', label: 'Dark Purple', dataContext: { 'colorClass': 'bg_purple_dark_4' } },
                        { value: 'purple', label: 'Purple', dataContext: { 'colorClass': 'bg_purple' } },
                        { value: 'lightPurple', label: 'Light Purple', dataContext: { 'colorClass': 'bg_purple_light_4' } }
                    ]}
                 ]">
    <ng-template let-colorClass="colorClass" let-label>
      <div class="circle_14px mar_right5"
           [ngClass]="colorClass">
      </div> {{label}}
    </ng-template>
  </particle-dropdown>
```
Notice how, in the `ng-template`, the variable definition value (in quotes) for `colorClass` matches up with the property of the same name in the data context objects for each option. Also notice how the variable definition for `label` has no value assigned, that's because the dropdown component will automatically put an option's label into the `$implicit` property, which Angular uses to fill in the value for any referenced variables that do not have a specified value. You can of course choose to explicitly add the label to the option's data context and use that value in the label variable assignment as well.
#### Selector: particle-dropdown
#### Inputs
- `value` string or number representing the value of the selected option
- `options` array of `DropdownOption | DropdownOptionGroup` acting as the options to populate the dropdown
- `disabled` whether the dropdown should be disabled (two-way model input)
- `classList`, `buttonClassList` CSS classes for the dropdown and its button
- `text` localized placeholder label
- `collapsedButtonTemplate` custom template for the collapsed button
- `collapsedButtonTooltipEnabled` whether to show the selected option tooltip
- `dropdownBoxMinWidth` minimum option-list width (default `200`)
- `inputId` ID for the control
#### Outputs
- `changed` emits the selected string or number when the value changes

## Icons
### IconSelectComponent
The icon select component allows a user to search for and select either a Fontawesome or Particle (custom) icon.
### Usage
The icon select lets users search and choose Font Awesome or Particle icons. It implements `ControlValueAccessor`; `selected` emits `{ value: string }` when a choice is confirmed.
### Inputs
- `value` setter for the internal value of the component
- `disabled` whether the component is disabled
- `buttonColorClass` CSS class to apply to the icon dialog show button
- `buttonSizing` the size (width/height) of the icon dialog show button in pixels
- `tooltipPosition` preferred tooltip placement
- `text` localized labels
#### Outputs
- `opened` event emitted on icon dialog open
- `selected` event emitted on icon dialog confirmation, emits the selected icon in the form of `{ value: string }`
- `closed` event emitted on icon dialog close

## Key filter directive
### KeyfilterDirective
Directive to apply to HTML input elements to filter out certain input.
#### Usage
Supported filter types are `alpha` (English alphabet only), `numeric` (digits, decimal point, or minus sign), `digits` (digits only), `alphanumeric`, and `url-token` (letters, digits, and hyphens). `allowSpaces` permits spaces. Note that pasted text is rejected in `url-token` mode.
#### Selector: particleKeyfilter
#### Inputs
- `particleKeyfilter` the filter type to apply to the host input
- `allowSpaces` whether to allow spaces in input (default `false`)

## Multi-select
### MultiSelectComponent
The multi-select is a custom control for choosing multiple values. It supports flat options or option groups, optional option templates, and keyboard navigation.
#### Usage
The multi-select implements `ControlValueAccessor` for an array of string or number values. Use `ngModel` or reactive forms, or listen to `changed` for the selected values. Flat options and labeled option groups can be mixed; option templates can use each option's `dataContext`.
#### Using Dropdown Options
The multi-select supports both flat options or option groups, and the options for a single multi-select can be a mix of the two. A multi-select option has a value (string or number), a label, disabled indicator, and an optional data context object (the data context object is not needed if you're not planning to use templating). Whether data context is passed in or not for an option, each option internally will have a data context object which will minimally contain the option's label (inserted into the `$implicit` property if not already taken, or the `label` property if `$implicit` is already present in the object). Multi-select option groups contain a group label, and an array of multi-select options.
#### Using Dropdown Option Templating
Multi-select option templating relies on Angular's `ng-template` syntax. To provide an option template to the multi-select, you simply define a `ng-template` as the content of the multi-select. If you do not wish to use templating, pass nothing into the content between the multi-select tags. To display data from an option's data context within the option template, you use Angular's `ng-template` `let-var` syntax. This allows you to define variables within the option template that will then be filled by the corresponding property in an option's data context. As mentioned in the previous section, the option's label is automatically added to each option's data context, so to display the label in the template, you can just define a variable without a value, and it will be filled by the `$implicit` entry. Here's an example of how a typical use case of the multi-select with templating would look:

```html
  <particle-multi-select [options]="[
                    { value: 'red', label: 'Red', dataContext: { 'colorClass': 'bg_red' } },
                    { value: 'green', label: 'Green', disabled: true, dataContext: { 'colorClass': 'bg_green' } },
                    { value: 'blue', label: 'Blue', dataContext: { 'colorClass': 'bg_blue' } },
                    { groupLabel: 'Purple Values', options: [
                        { value: 'darkPurple', label: 'Dark Purple', dataContext: { 'colorClass': 'bg_purple_dark_4' } },
                        { value: 'purple', label: 'Purple', dataContext: { 'colorClass': 'bg_purple' } },
                        { value: 'lightPurple', label: 'Light Purple', dataContext: { 'colorClass': 'bg_purple_light_4' } }
                    ]}
                 ]">
    <ng-template let-colorClass="colorClass" let-label>
      <div class="circle_14px mar_right5"
           [ngClass]="colorClass">
      </div> {{label}}
    </ng-template>
  </particle-multi-select>
```
Notice how, in the `ng-template`, the variable definition value (in quotes) for `colorClass` matches up with the property of the same name in the data context objects for each option. Also notice how the variable definition for `label` has no value assigned, that's because the multi-select component will automatically put an option's label into the `$implicit` property, which Angular uses to fill in the value for any referenced variables that do not have a specified value. You can of course choose to explicitly add the label to the option's data context and use that value in the label variable assignment as well.
#### Selector: particle-multi-select
#### Inputs
- `value` array of strings or numbers representing the value of the selected options
- `options` array of `MultiSelectOption | MultiSelectOptionGroup` acting as the options to populate the multi-select
- `disabled` whether the multi-select should be disabled (two-way model input)
- `classList`, `buttonClassList`, `entryClassList` CSS classes for the control and selected entries
- `text` localized labels
- `type` display mode: `input` or `expanded`
- `maxExpandedEntries`, `expandedAsGrid` configure expanded display
- `collapsedButtonTemplate` custom template for the collapsed button
- `inputId` ID for the control
#### Outputs
- `changed` emits the selected array when it changes

## Notifications
### Notifications
A notification is a simple way to provide feedback to a user in respect to some action (successful resource save, some error occurred, etc).
Notifications have an ID (system generated), severity (`'success' | 'info' | 'warn' | 'error'`), summary and detail message (optional).
### NotificationComponent
The notification component allows for the display of notifications in an application.
#### Usage
The notification component should be dropped into the app root so that the display of notifications is available throughout the entire application. Once the component has been placed, no further action is needed. It's up to other components/services to add notifications for display in the notification component.
#### Selector: particle-notification
#### Inputs
- `text` localized dismiss label
### NotificationService
The notification service is a root `Injectable` that allows components/services throughout an application to add notifications to the notification pool for display.
#### Usage
Inject the service and call `add` with a notification. Notifications are removed after 3000 ms by default; `setNotificationLife` changes the lifetime for subsequently added notifications.
#### Methods
- `add` accepts a notification object and adds it to the current notifications array
- `deleteNotification` accepts a notification ID and deletes the corresponding notification (if it exists)
- `getNotifications` get an array of the current notifications as an RxJS Observable
- `setNotificationLife` set the notification life for new notifications

## Ordinal number pipe
### OrdinalNumberPipe
The ordinal number pipe transforms a number into an ordinal number (1 => 1st, 2 => 2nd, 3 => 3rd, etc).
#### Usage
The ordinal number pipe accepts a number or a numeric string and transforms it into ordinal format.
#### Name: ordinalNumber

## Paginator
### PaginatorComponent
The paginator component is a widget that provides controls for paginating a list.
#### Usage
The paginator accepts page-size options, the selected page size, and the total item count. It emits a `PaginationEvent` when a user changes the page or page size; the host application applies the event to its data query. Pages are zero-based (`activePage` starts at `0`).
#### Selector: particle-paginator
#### Inputs
- `pageSizeOptions` an array of numbers representing the available page size options
- `pageSize` a number representing the currently selected page size
- `totalLength` the total length of the unpaginated list
- `startingPage` initial zero-based page (default `0`)
- `showPages`, `showFirstLast`, `showButtonLabels`, `showResultsPanel` control optional paginator UI
- `text` localized labels
#### Outputs
- `paginate` emits `{ activePage: number, pageSize: number, totalLength: number }`

## Popover
### PopoverComponent
The popover component displays a popover with dynamic content around a given target.
#### Usage
The popover displays projected content beside a target. Call `toggle(event)` to open it at the event target, or `close()` to dismiss it. It also closes on outside click and Escape.
#### Selector: particle-popover
#### Inputs
- `offset` pixel spacing from its target (default `5`)
- `width`, `height` numeric pixel dimensions; omit or pass an empty value for `auto`
- `classList` CSS classes for the popover
- `targetOverride` optional alternate target element
- `openDirection` (`above` or `below`), `alignment` (`left` or `center`), and `scaleForMobile` placement and mobile sizing options
#### Outputs
- `opened` event emitted on popover open
- `closed` event emitted on popover close
- `arrowDown`, `arrowUp` emitted for keyboard navigation from the popover

## Profile picture
### ProfilePicComponent
The profile pic component displays a round image with a tooltip description to act as a profile picture.
#### Usage
Set `imageUrl` to display an image, or `gravatarEmail` to use a Gravatar. The circular image size and margin are configurable.
#### Selector: particle-profile-pic
#### Inputs
- `imageUrl` image URL
- `gravatarEmail` email used to generate a Gravatar URL
- `size` image width and height (default `50px`)
- `margin` CSS margin
- `toolTip` tooltip text
- `tooltipDisabled` whether to disable the tooltip

## Rich-text editor
### RichTextComponent
The rich-text component wraps a Tiptap editor with configurable toolbar capabilities for headings, formatting, lists, alignment, links, images, video, and dividers.
#### Usage
The editor implements `ControlValueAccessor` for HTML string values. `textChanged` emits `{ htmlValue, textValue }` when content changes.
#### Selector: particle-rich-text
#### Inputs
- `value` HTML string value (or use Angular forms)
- `hideControls` whether to hide editor controls
- `height` editor height
- `readonly` whether the editor is read-only
- `placeholder` text shown when empty
- `editorClass` CSS classes for the editor
- `capabilities` enables/disables supported editor features
- `text` localized toolbar and dialog labels
#### Outputs
- `textChanged` emits `{ htmlValue: string, textValue: string }`

## Slider
### SliderComponent
The slider lets a user select a number using a range control or a number input.
#### Usage
The slider implements `ControlValueAccessor` for a numeric value. Use Angular forms or listen to `input` for the current number.
#### Selector: particle-slider
#### Inputs
- `value` setter for the internal value of the component
- `min` setter for the minimum value of the selectable range (default 0)
- `max` setter for the maximum value of the selectable range (default 100)
- `step` setter for the step size of the number range (default 1)
- `unit` setter for the unit represented by the component value (purely for display purposes)
- `disabled` whether the component is disabled
- `ariaLabel` a string to append to the aria-label for the range/number input
- `inputClassList` class-list to assign to the number input
- `text` localized labels
#### Outputs
- `input` event emitted on range/number input's `input` event, emits the current value of the component

## Tooltip directive
### TooltipDirective
The tooltip directive allows for a tooltip to be displayed around an HTML element.
#### Usage
Bind the directive to an element; it shows on mouse enter and hides on mouse leave or click. `tooltipPosition` is a preferred position, with alternative placements tried when needed.
#### Selector: `[particleTooltip]`
#### Inputs
- `particleTooltip` the tooltip text
- `tooltipPosition` `'left' | 'right' | 'top' | 'bottom'` (default `bottom`)
- `tooltipDisabled` whether the tooltip is disabled

## Week picker
### WeekPickerComponent
The week picker component allows for a user to select a week of the year via a calendar widget.
#### Usage
The week picker implements `ControlValueAccessor` for `{ start: Date, end: Date }`. Use Angular forms or listen to `weekSelected`; the start and end dates must describe the same full week.
#### Selector: particle-week-picker
#### Inputs
- `value` setter for the internal value of the component
- `disabled` whether the component is disabled
- `dateRange` optional `{ start?: Date, end?: Date }` selection bounds
- `inputClassList` CSS class list to apply to the week display input
- `calendarButtonClassList` CSS class list to apply to the calendar widget button
- `ariaLabel` aria label to apply to the component
- `dateFormat` the Angular date pipe format to apply to the selected week preview
- `closeOnSelect` whether to close the picker after a week is selected
- `text` localized calendar and picker labels
#### Outputs
- `weekSelected` event emitted on week select, emits the selected week in the following format: `{ start: Date, end: Date }`


## Accordion
### AccordionComponent
The accordion contains expandable items. By default, one item can be expanded at a time; set `multiple` to allow multiple open items.
#### Usage
Use `particle-accordion-item` for each entry, with `particleAccordionContent` and optionally `particleAccordionHeader` templates for custom content.
#### Selector: particle-accordion
#### Inputs
- `multiple` allow multiple expanded items (default `false`)
- `height`, `headerClass`, `textClass` style the item header and text
- `iconCollapsed`, `iconExpanded`, `showIcon` configure the header icon
- `text` localized expand/collapse labels

#### Selector: particle-accordion-item
#### Inputs
- `header` item heading
- `open` whether the item starts expanded
- `disabled` prevent the item from expanding
- `headerClass` CSS classes for this item's header

Use `<ng-template particleAccordionHeader>` and `<ng-template particleAccordionContent>` inside an item to provide custom header/content templates.

## Date range picker
### DateRangePickerComponent
Select a start and end date using two date inputs and calendars. The component implements `ControlValueAccessor` for `{ start: Date | null, end: Date | null }`; use `ngModel` or reactive forms to bind the range.
#### Selector: particle-date-range-picker
#### Inputs
- `dateRange` `{ minDate: Date, maxDate: Date }` allowable date boundaries
- `disabled`, `inputId`, `ariaLabel`
- `inputClassList`, `calendarButtonClassList` CSS classes for the controls
- `dateFormat` Angular date format for the displayed range
- `text` localized labels

## Autocomplete input
### AutoCompleteInput
An input with a projected suggestion list. It emits the search string after a 350 ms debounce; the host supplies and filters the suggestions.
#### Selector: particle-auto-complete-input
#### Inputs
- `placeholder` prompt shown in the input
- `classList` CSS classes for the input
#### Outputs
- `searchString` emits the debounced query

## Checkbox, toggle switch, and radio buttons
### CheckboxComponent
#### Selector: particle-checkbox
A form control accepting boolean values or the string values `'Y'` and `'N'`.
#### Inputs
- `value`, `disabled`, `size`, `inputId`, `text`

### ToggleSwitchComponent
#### Selector: particle-toggle-switch
A boolean form control with customizable affirmative/negative labels, icons, and colors through `options` (`ToggleOptions`).
#### Inputs and outputs
- `disabled` is a two-way model input; `options` configures the two states
- `changed` emits the new boolean value

### RadioButtonsComponent
#### Selector: particle-radio-buttons
A single-value form control built from `DropdownOption[]` entries.
#### Inputs
- `options`, `colorClass`, `isDisplayColumn`, `inputId`

## Input mask
### InputMaskComponent
#### Selector: particle-input-mask
Applies a mask to a text input and implements `ControlValueAccessor`. Mask tokens are `9` for a digit, `a` for a character matching `characterPattern`, and `*` for either; `?` marks the following mask portion optional.
#### Inputs
- `mask`, `characterPattern`, `slotChar`, `autoClear`, `unmask`
- `type`, `inputId`, `name`, `placeholder`, `styleClass`, `style`
- `disabled`, `readonly`, `required`, `ariaLabel`, `ariaRequired`, `autocomplete`, `autoFocus`, `size`, `maxlength`, `tabindex`
#### Outputs
- `onComplete`, `onFocus`, `onBlur`, `onInput`

## Dialog helpers
### ConfirmationDialog
#### Selector: particle-confirmation-dialog
Confirmation prompt with configurable dimensions, icon, and localized text. Call `open(item, message, title?)` to display it.
#### Inputs and outputs
- `iconClass`, `width`, `height`, `text`
- `confirmed` emits the item passed to `open`; `closed` signals closure

### TemplatedDialog
#### Selector: particle-templated-dialog
Dialog shell that accepts content templates and can prompt before closing when data has unsaved changes. Call `open()` and `close()` on the component.
#### Inputs and outputs
- `data`, `title`, `description`, `icon`, `width`, `height`
- `checkUnsavedChanges`, `allowClose`, `showMaximize`, `text`
- `subheaderTemplate`, `contentTemplate`, `leftSidebarTemplate`, `mainAreaTemplate`, `footerTemplate`
- `closed` emits when the dialog closes

## Context menu
### ContextMenuComponent
#### Selector: particle-context-menu
A popover-backed menu whose entries have a key, text, and optional icon/disabled state (`ContextMenuEntry`).
#### Inputs and outputs
- `title` and `entries` are two-way model inputs; `width`, `height`, `openDirection`, and `scaleForMobile` configure display
- `selected` emits the selected entry key; `closed` emits on close

## Slideover and layouts
### SlideoverComponent
#### Selector: particle-slideover
Responsive sliding panel with focus trapping and optional modal behavior. Call `open()`, `close()`, or `toggle()`.
#### Inputs and outputs
- `position` (`left`, `right`, `top`, `bottom`), `modal`, `width`, `height`, `bgClass`
- `breakpoint`, `hideCloseButton`, `text`
- `opened`, `closed`

### LayoutFullwidthSidebarComponent
#### Selector: particle-layout-fullwidth-sidebar
Responsive full-width layout with a right sidebar and mobile slideover. The main and sidebar regions are supplied as `TemplateRef` inputs.

### LayoutFullFramingComponent
#### Selector: particle-layout-full-framing
Full-frame layout with header, footer, main content, and optional right sidebar templates. Both layout components expose template/container class inputs, sidebar width, responsive breakpoint, and mobile-sidebar controls.

## Other components
### IdleTimeoutComponent
#### Selector: particle-idle-timeout
Displays a session-expiring dialog after inactivity and emits `timerEnd` when the countdown expires. `timeoutInSeconds` defaults to 600; `text` customizes its labels. Activity/reset is synchronized across browser tabs.

### ScrollToTopComponent
#### Selector: particle-scroll-to-top
Displays a scroll-to-top control for the window or a supplied scroll container. Inputs: `content`, `scrollDistance` (default `500`), `bottomOffset` (default `50`), and `text`.

### LoaderComponent
#### Selector: particle-loader
Loading indicator. Inputs: `text`, `disableText`, and `colors` (provide exactly three colors to customize the gradient).

### ProgressBarComponent
#### Selector: particle-progress-bar
Progress display. `percentComplete` is floored to an integer; `backgroundColorClass`, `progressColorClass`, `showPercentComplete`, `borderRadius`, `height`, `showBorder`, and `showMovement` customize its appearance.

### TooltipComponent
#### Selector: particle-tooltip
Low-level tooltip overlay used by `TooltipDirective`; for standard use, apply `[particleTooltip]` rather than adding this component directly. Inputs: `text` and `position`.

## Other directives and exports
- `BackgroundCarouselDirective` (`[particleCarousel]`) cycles an element's background image. Set `particleCarouselOptions` with `images`, `transitionTime`, `viewTime`, and `resetInterval`.
- Accordion helper directives are `[particleAccordionHeader]` and `[particleAccordionContent]`; accordion items use `particle-accordion-item`.
- `ParticleIconsModule` is the package's NgModule export for icon registration; the other UI components are standalone.
- `DialogService`, `NotificationService`, `ThemingService`, `LocalStorageService`, `BaseDataService`, and `JsonInterceptor` are exported for application-level integrations.
- Exported model types include dropdown/multi-select options, notifications, pagination events, themes, rich-text capabilities, carousel options, and context-menu entries.

## Development

Run these commands from the repository root:

| Command | Purpose |
| --- | --- |
| `npm start` | Start the Angular demo application on port `4242` |
| `npm test` | Run unit tests through the Angular Vitest builder, with coverage thresholds configured for the library |
| `npm run build` | Build the demo application for production |
| `npm run package` | Build the CSS bundle and package the Angular library |
| `npm run lint` | Run Angular lint checks |

## Further Help

For more help, please reach out to `nick@entake.io`.
