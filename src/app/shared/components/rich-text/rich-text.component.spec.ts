import { TestBed } from '@angular/core/testing';
import { describe, expect, it, vi } from 'vitest';
import { RichTextComponent } from './rich-text.component';

describe('RichTextComponent', () => {
  it('updates form values and emits editor text changes', () => {
    const fixture = TestBed.createComponent(RichTextComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const onChange = vi.fn();
    const textChanged = vi.fn();
    component.registerOnChange(onChange);
    component.textChanged.subscribe(textChanged);

    component.writeValue('<p>Initial</p>');
    expect(component.value).toBe('<p>Initial</p>');
    component.value = '<p></p>';
    expect(component.value).toBeNull();
    expect(onChange).toHaveBeenCalledWith(null);

    component.editor.commands.setContent('<p>Updated</p>');
    expect(textChanged).toHaveBeenCalledWith({textValue: 'Updated', htmlValue: '<p>Updated</p>'});
    component.focus();
    component.setDisabledState(false);
  });

  it('prepares link, image, and video dialogs and applies editor actions', () => {
    const fixture = TestBed.createComponent(RichTextComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.openLinkDialog();
    expect(component.dialogType).toBe('link');
    component.dialogLink = 'https://example.test';
    component.changeEditorLink('save');
    expect(component.dialogType).toBeNull();
    expect(component.editor.getAttributes('link').href).toBe('https://example.test');

    component.openImageDialog();
    expect(component.dialogType).toBe('image');
    component.dialogLink = 'https://example.test/image.png';
    component.changeEditorLink('save');
    expect(component.editor.getAttributes('image').src).toBe('https://example.test/image.png');

    component.openVideoDialog();
    expect(component.dialogType).toBe('video');
    component.changeEditorLink('cancel');
    expect(component.dialogType).toBeNull();
    component.changeEditorLink('remove');
  });

  it('handles editor editability, internal links, video saves, and no-op dialog actions', () => {
    const fixture = TestBed.createComponent(RichTextComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    const setEditable = vi.spyOn(component.editor, 'setEditable');

    component.readonly = true;
    component.readonly = false;
    component.setDisabledState(true);
    expect(setEditable).toHaveBeenLastCalledWith(true);

    const focus = vi.fn();
    const setYoutubeVideo = vi.fn();
    Object.defineProperty(component.editor, 'commands', {
      configurable: true,
      get: () => ({focus, setYoutubeVideo})
    });
    component.focus();
    expect(focus).toHaveBeenCalledWith('start');

    component.dialogType = 'link';
    component.dialogLink = '/relative/path';
    component.changeEditorLink('save');
    expect(component.editor.getAttributes('link')).toMatchObject({href: '/relative/path', target: '_self'});

    component.dialogType = 'video';
    component.dialogLink = 'https://youtu.be/example';
    component.changeEditorLink('save');
    expect(setYoutubeVideo).toHaveBeenCalledWith({src: 'https://youtu.be/example', width: 640, height: 400});

    component.dialogType = 'unknown';
    component.dialogLink = 'unused';
    component.changeEditorLink('save');
    expect(component.dialogType).toBeNull();
    component.changeEditorLink('cancel');
  });

  it('renders external and same-site links with the appropriate target attributes', () => {
    const fixture = TestBed.createComponent(RichTextComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;

    component.editor.commands.setContent('<p><a href="https://external.example">External</a></p>');
    expect(component.editor.getHTML()).toContain('target="_blank"');
    expect(component.editor.getHTML()).toContain('rel="noopener noreferrer nofollow"');

    component.editor.commands.setContent('<p><a href="/local">Local</a></p>');
    expect(component.editor.getHTML()).toContain('target="_self"');
    expect(component.editor.getHTML()).not.toContain('rel="noopener noreferrer nofollow"');
  });
});