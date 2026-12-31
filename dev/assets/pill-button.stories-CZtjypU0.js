import{j as p}from"./jsx-runtime-EKYJJIwR.js";import{g as t}from"./get-enum-arg-y2kIuzNl.js";import{P as e}from"./index-PxYKK8b8.js";import{C as s}from"./index-Bton8BIe.js";import{R as a}from"./release-branch-D9ze_MWd.js";import"./clsx-B-dksMZM.js";import"./paragraph-Cjr17Zr9.js";import"./constants-C0G6BcTz.js";import"./constants-mr6oDAjr.js";import"./theme-B7rhewEt.js";const w={title:"Button/PillButton",component:e,argTypes:{type:t(e.Type,e.Type.primary),size:t(e.Size,e.Size.s),theme:t(e.Theme,e.Theme.normal),style:t(e.Style,e.Style.dark),showLeft:{control:"boolean"},showRight:{control:"boolean"}}},o={args:{text:"文字",type:e.Type.primary,size:e.Size.s,theme:e.Theme.normal,style:e.Style.dark,disabled:!1,loading:!1},parameters:{controls:{exclude:["className","leftIconComponent","rightIconComponent","showLeft","showRight"]}}},n={args:{text:"文字",type:e.Type.primary,size:e.Size.s,theme:e.Theme.normal,style:e.Style.dark,disabled:!1,loading:!1,showLeft:!0,showRight:!0},parameters:{controls:{exclude:["className","leftIconComponent","rightIconComponent"]}},render:({showLeft:l,showRight:i,...m})=>p.jsx(e,{...m,leftIconComponent:l?s(a.master):void 0,rightIconComponent:i?s(a.master):void 0})},r={args:{text:"贊助支持",href:"https://support.twreporter.org/",target:"_blank",type:e.Type.primary,size:e.Size.l,theme:e.Theme.normal,style:e.Style.dark,disabled:!1,loading:!1},parameters:{controls:{exclude:["className","leftIconComponent","rightIconComponent","showLeft","showRight"]}}};o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    text: '文字',
    type: PillButton.Type.primary,
    size: PillButton.Size.s,
    theme: PillButton.Theme.normal,
    style: PillButton.Style.dark,
    disabled: false,
    loading: false
  },
  parameters: {
    controls: {
      exclude: ['className', 'leftIconComponent', 'rightIconComponent', 'showLeft', 'showRight']
    }
  }
}`,...o.parameters?.docs?.source}}};n.parameters={...n.parameters,docs:{...n.parameters?.docs,source:{originalSource:`{
  args: {
    text: '文字',
    type: PillButton.Type.primary,
    size: PillButton.Size.s,
    theme: PillButton.Theme.normal,
    style: PillButton.Style.dark,
    disabled: false,
    loading: false,
    showLeft: true,
    showRight: true
  },
  parameters: {
    controls: {
      exclude: ['className', 'leftIconComponent', 'rightIconComponent']
    }
  },
  render: ({
    showLeft,
    showRight,
    ...rest
  }) => <PillButton {...rest} leftIconComponent={showLeft ? Cross(RELEASE_BRANCH.master) : undefined} rightIconComponent={showRight ? Cross(RELEASE_BRANCH.master) : undefined} />
}`,...n.parameters?.docs?.source}}};r.parameters={...r.parameters,docs:{...r.parameters?.docs,source:{originalSource:`{
  args: {
    text: '贊助支持',
    href: 'https://support.twreporter.org/',
    target: '_blank',
    type: PillButton.Type.primary,
    size: PillButton.Size.l,
    theme: PillButton.Theme.normal,
    style: PillButton.Style.dark,
    disabled: false,
    loading: false
  },
  parameters: {
    controls: {
      exclude: ['className', 'leftIconComponent', 'rightIconComponent', 'showLeft', 'showRight']
    }
  }
}`,...r.parameters?.docs?.source}}};const T=["Basic","ToggleIconDisplay","Link"];export{o as Basic,r as Link,n as ToggleIconDisplay,T as __namedExportsOrder,w as default};
