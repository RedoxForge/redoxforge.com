import React from "react";
import {
  Editor,
  EditorState,
  RichUtils,
  AtomicBlockUtils,
  convertFromRaw,
  convertToRaw,
  DefaultDraftBlockRenderMap,
} from "draft-js";
import { Map } from "immutable";

const blockRenderMap = Map({
  "unordered-list-item": {
    element: "li",
    wrapper: <ul className="custom-list-style" />,
  },
});

const extendedBlockRenderMap = DefaultDraftBlockRenderMap.merge(blockRenderMap);

const Image = (props) => {
  const contentState = props.contentState;
  const entity = contentState.getEntity(props.block.getEntityAt(0));
  const { src, style, width, height } = entity.getData();
  return <img src={src} className={style} width={width} height={height} />;
};

class RichTextEditor extends React.Component {
  constructor(props) {
    super(props);

    if (!this.props.value) {
      this.state = {
        editorState: EditorState.createEmpty(),
      };
    } else {
      const rawContent = JSON.parse(this.props.value);
      const contentState = convertFromRaw(rawContent);

      this.state = {
        editorState: EditorState.createWithContent(contentState),
      };
    }

    this.onChange = (editorState) => {
      this.setState({ editorState });
      this.props.onChange(
        JSON.stringify(convertToRaw(editorState.getCurrentContent()))
      );
    };

    this.handleKeyCommand = this.handleKeyCommand.bind(this);
    this._toggleBlockType = this._toggleBlockType.bind(this);
  }

  blockRendererFn(block) {
    if (block.getType() === 'atomic') {
      return {
        component: Image,
        editable: false,
      };
    }

    return null;
  }

  handleKeyCommand(command, editorState) {
    const newState = RichUtils.handleKeyCommand(editorState, command);
    if (newState) {
      this.onChange(newState);
      return "handled";
    }
    return "not-handled";
  }

  _onBoldClick() {
    this.onChange(RichUtils.toggleInlineStyle(this.state.editorState, "BOLD"));
  }

  _onItalicClick() {
    this.onChange(
      RichUtils.toggleInlineStyle(this.state.editorState, "ITALIC")
    );
  }

  _onUnderlineClick() {
    this.onChange(
      RichUtils.toggleInlineStyle(this.state.editorState, "UNDERLINE")
    );
  }

  _toggleBlockType(blockType) {
    this.onChange(RichUtils.toggleBlockType(this.state.editorState, blockType));
  }

  _onImageUpload(e) {
    const file = e.target.files[0];
    if (!file.type.startsWith("image/")) {
      alert("File must be an image.");
      return;
    }
    if (file.size > 1024 * 1024) {
      // 1MB limit
      alert("File size must not exceed 1MB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = (fileUploadEvent) => {
      const imageUrl = fileUploadEvent.target.result;

      // Create new image object
      let img = new window.Image();
      img.onload = () => {
        // Prompt the user to input desired width and height
        let width = parseInt(
          prompt("Enter desired image width:", img.width),
          10
        );
        let height = 0;
        //let height = parseInt(prompt('Enter desired image height:', img.height), 10);

        if (isNaN(width) || isNaN(height)) {
          alert("Invalid width or height. Using original image dimensions.");
          width = img.width;
          height = img.height;
        }

        // Save the width and height as part of the entity data
        const contentState = this.state.editorState.getCurrentContent();
        const contentStateWithEntity = contentState.createEntity(
          "IMAGE",
          "IMMUTABLE",
          {
            src: imageUrl,
            style: "rounded-lg content",
            width: width,
            height: height,
          }
        );
        const entityKey = contentStateWithEntity.getLastCreatedEntityKey();
        const newEditorState = EditorState.set(this.state.editorState, {
          currentContent: contentStateWithEntity,
        });

        this.setState(
          {
            editorState: AtomicBlockUtils.insertAtomicBlock(
              newEditorState,
              entityKey,
              " "
            ),
          },
          () => {
            setTimeout(() => this.onChange(this.state.editorState), 0);
          }
        );
      };
      img.src = imageUrl;
    };
    reader.onerror = () => {
      alert("There was an error reading the file. Please try again.");
    };
    reader.readAsDataURL(file);
  }

  _onImageUrlAdd() {
    const imageUrl = window.prompt("Enter the URL of the image:");
    if (!imageUrl) {
      alert("You must provide a URL.");
      return;
    }
    // Create new image object
    let img = new window.Image();
    img.onload = () => {
      // Prompt the user to input desired width and height
      let width = parseInt(prompt("Enter desired image width:", img.width), 10);
      let height = 0;

      if (isNaN(width) || isNaN(height)) {
        alert("Invalid width or height. Using original image dimensions.");
        width = img.width;
        height = img.height;
      }

      // Save the width and height as part of the entity data
      const contentState = this.state.editorState.getCurrentContent();
      const contentStateWithEntity = contentState.createEntity(
        "IMAGE",
        "IMMUTABLE",
        {
          src: imageUrl,
          style: "rounded-lg content",
          width: width,
          height: height,
        }
      );
      const entityKey = contentStateWithEntity.getLastCreatedEntityKey();
      const newEditorState = EditorState.set(this.state.editorState, {
        currentContent: contentStateWithEntity,
      });

      this.setState(
        {
          editorState: AtomicBlockUtils.insertAtomicBlock(
            newEditorState,
            entityKey,
            " "
          ),
        },
        () => {
          setTimeout(() => this.onChange(this.state.editorState), 0);
        }
      );
    };
    img.onerror = () => {
      alert(
        "There was an error loading the image. Please check the URL and try again."
      );
    };
    img.src = imageUrl;
  }

  render() {
    return (
      <div className="w-full mb-4 border border-gray-200 rounded-lg bg-gray-50 dark:bg-gray-700 dark:border-gray-600">
        <div className="flex items-center justify-between px-3 py-2 border-b dark:border-gray-600">
          <div className="flex flex-wrap items-center divide-gray-200 sm:divide-x dark:divide-gray-600">
            <div className="flex items-center space-x-1 sm:pr-4">
              <button
                type="button"
                className="p-2 text-gray-500 rounded cursor-pointer hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-600"
                onClick={this._onBoldClick.bind(this)}
              >
                <svg
                  className="h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 384 512"
                  fill="currentColor"
                >
                  <path d="M0 64C0 46.3 14.3 32 32 32H80 96 224c70.7 0 128 57.3 128 128c0 31.3-11.3 60.1-30 82.3c37.1 22.4 62 63.1 62 109.7c0 70.7-57.3 128-128 128H96 80 32c-17.7 0-32-14.3-32-32s14.3-32 32-32H48V256 96H32C14.3 96 0 81.7 0 64zM224 224c35.3 0 64-28.7 64-64s-28.7-64-64-64H112V224H224zM112 288V416H256c35.3 0 64-28.7 64-64s-28.7-64-64-64H224 112z" />
                </svg>
                <span className="sr-only">Bold</span>
              </button>
              <button
                type="button"
                className="p-2 text-gray-500 rounded cursor-pointer hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-600"
                onClick={this._onItalicClick.bind(this)}
              >
                <svg
                  className="h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 384 512"
                  fill="currentColor"
                >
                  <path d="M128 64c0-17.7 14.3-32 32-32H352c17.7 0 32 14.3 32 32s-14.3 32-32 32H293.3L160 416h64c17.7 0 32 14.3 32 32s-14.3 32-32 32H32c-17.7 0-32-14.3-32-32s14.3-32 32-32H90.7L224 96H160c-17.7 0-32-14.3-32-32z" />
                </svg>
                <span className="sr-only">Italic</span>
              </button>
              <button
                type="button"
                className="p-2 text-gray-500 rounded cursor-pointer hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-600"
                onClick={this._onUnderlineClick.bind(this)}
              >
                <svg
                  className="h-4 w-4"
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 448 512"
                  fill="currentColor"
                >
                  <path d="M16 64c0-17.7 14.3-32 32-32h96c17.7 0 32 14.3 32 32s-14.3 32-32 32H128V224c0 53 43 96 96 96s96-43 96-96V96H304c-17.7 0-32-14.3-32-32s14.3-32 32-32h96c17.7 0 32 14.3 32 32s-14.3 32-32 32H384V224c0 88.4-71.6 160-160 160s-160-71.6-160-160V96H48C30.3 96 16 81.7 16 64zM0 448c0-17.7 14.3-32 32-32H416c17.7 0 32 14.3 32 32s-14.3 32-32 32H32c-17.7 0-32-14.3-32-32z" />
                </svg>
                <span className="sr-only">Underline</span>
              </button>

              <button
                type="button"
                className="p-2 text-gray-500 rounded cursor-pointer hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-600"
                onClick={() => this._toggleBlockType("unordered-list-item")}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 512 512"
                  className="h-4 w-4"
                  fill="currentColor"
                >
                  <path d="M40 48C26.7 48 16 58.7 16 72v48c0 13.3 10.7 24 24 24H88c13.3 0 24-10.7 24-24V72c0-13.3-10.7-24-24-24H40zM192 64c-17.7 0-32 14.3-32 32s14.3 32 32 32H480c17.7 0 32-14.3 32-32s-14.3-32-32-32H192zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32H480c17.7 0 32-14.3 32-32s-14.3-32-32-32H192zm0 160c-17.7 0-32 14.3-32 32s14.3 32 32 32H480c17.7 0 32-14.3 32-32s-14.3-32-32-32H192zM16 232v48c0 13.3 10.7 24 24 24H88c13.3 0 24-10.7 24-24V232c0-13.3-10.7-24-24-24H40c-13.3 0-24 10.7-24 24zM40 368c-13.3 0-24 10.7-24 24v48c0 13.3 10.7 24 24 24H88c13.3 0 24-10.7 24-24V392c0-13.3-10.7-24-24-24H40z" />
                </svg>
              </button>

              <label
                className="p-2 text-gray-500 rounded cursor-pointer hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-600"
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 448 512"
                  className="h-4 w-4"
                  fill="currentColor"
                >
                  <path d="M246.6 9.4c-12.5-12.5-32.8-12.5-45.3 0l-128 128c-12.5 12.5-12.5 32.8 0 45.3s32.8 12.5 45.3 0L192 109.3V320c0 17.7 14.3 32 32 32s32-14.3 32-32V109.3l73.4 73.4c12.5 12.5 32.8 12.5 45.3 0s12.5-32.8 0-45.3l-128-128zM64 352c0-17.7-14.3-32-32-32s-32 14.3-32 32v64c0 53 43 96 96 96H352c53 0 96-43 96-96V352c0-17.7-14.3-32-32-32s-32 14.3-32 32v64c0 17.7-14.3 32-32 32H96c-17.7 0-32-14.3-32-32V352z" />
                </svg>
                <input
                  type="file"
                  accept="image/*"
                  onChange={this._onImageUpload.bind(this)}
                  style={{ display: "none" }}
                />
              </label>

              <button
                type="button"
                className="p-2 text-gray-500 rounded cursor-pointer hover:text-gray-900 hover:bg-gray-100 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-600"
                onClick={this._onImageUrlAdd.bind(this)}
              >
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  viewBox="0 0 640 512"
                  className="h-4 w-5"
                  fill="currentColor"
                >
                  <path d="M579.8 267.7c56.5-56.5 56.5-148 0-204.5c-50-50-128.8-56.5-186.3-15.4l-1.6 1.1c-14.4 10.3-17.7 30.3-7.4 44.6s30.3 17.7 44.6 7.4l1.6-1.1c32.1-22.9 76-19.3 103.8 8.6c31.5 31.5 31.5 82.5 0 114L422.3 334.8c-31.5 31.5-82.5 31.5-114 0c-27.9-27.9-31.5-71.8-8.6-103.8l1.1-1.6c10.3-14.4 6.9-34.4-7.4-44.6s-34.4-6.9-44.6 7.4l-1.1 1.6C206.5 251.2 213 330 263 380c56.5 56.5 148 56.5 204.5 0L579.8 267.7zM60.2 244.3c-56.5 56.5-56.5 148 0 204.5c50 50 128.8 56.5 186.3 15.4l1.6-1.1c14.4-10.3 17.7-30.3 7.4-44.6s-30.3-17.7-44.6-7.4l-1.6 1.1c-32.1 22.9-76 19.3-103.8-8.6C74 372 74 321 105.5 289.5L217.7 177.2c31.5-31.5 82.5-31.5 114 0c27.9 27.9 31.5 71.8 8.6 103.9l-1.1 1.6c-10.3 14.4-6.9 34.4 7.4 44.6s34.4 6.9 44.6-7.4l1.1-1.6C433.5 260.8 427 182 377 132c-56.5-56.5-148-56.5-204.5 0L60.2 244.3z" />
                </svg>
                <span className="sr-only">Link Image</span>
              </button>
              
            </div>
            <div className="flex flex-wrap items-center space-x-1 sm:pl-4">
              {/* Add other buttons here */}
            </div>
          </div>
        </div>
        <div className="px-4 py-2 text-gray-800 dark:text-white bg-white rounded-b-lg dark:bg-gray-800">
          <Editor
            editorState={this.state.editorState}
            onChange={this.onChange}
            handleKeyCommand={this.handleKeyCommand}
            blockRenderMap={extendedBlockRenderMap}
            blockRendererFn={this.blockRendererFn.bind(this)}
          />
        </div>
      </div>
    );
  }

  myBlockRenderer = (contentBlock) => {
    const type = contentBlock.getType();
    if (type === "atomic") {
      return {
        component: Image,
        editable: false,
        props: {
          contentState: this.state.editorState.getCurrentContent(),
        },
      };
    }
  };
}

export default RichTextEditor;
