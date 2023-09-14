'use client'

import React, { useState } from 'react';
import CustomAlert from "@/components/CustomAlert"
import GoBackButton from "@/components/BackButton"
import Footer from '@/components/Footer';
import Image from 'next/image';

const HowToJoinTab = ({ title, steps, copyToClipboard }) => {
  return (
    <div className="overflow-hidden mx-2 p-4">
      <h2 className="animate-fade-in-down text-2xl font-semibold">{title}</h2>
      <ol className="animate-fade-in-right list-decimal list-inside text-gray-700 dark:text-gray-400 text-xl">
        {steps.map((step, index) => (
          <li key={index} className="mt-8 mb-2">
            {Array.isArray(step.text) ? step.text.map((textPart, i) => (
              <span key={i} className={textPart.isBold ? 'font-bold text-text-color dark:text-dark-text-color' : ''}>
                {textPart.content}
              </span>
            )) : step.text}
            {step.copyText &&
              <span onClick={() => copyToClipboard(step.copyText, step.alertTitle, step.alertMessage)} className="text-theme-color hover:cursor-pointer">
                {step.copyText}
              </span>}
            {step.extra &&
              <>
                {step.extra.text}
                {step.extra.copyText &&
                  <span onClick={() => copyToClipboard(step.extra.copyText, step.extra.alertTitle, step.extra.alertMessage)} className="text-theme-color hover:cursor-pointer">
                    {step.extra.copyText}
                  </span>}
              </>}
            {step.image && <Image src={step.image} alt={step.imageAlt} width={999} height={999} />}
          </li>
        ))}
      </ol>
    </div>
  );
}

export default function HowToJoin() {
  const [alert, setAlert] = useState(null);
  const [activeTab, setActiveTab] = useState('java');

  const copyToClipboard = (str, alertTitle, alertMessage) => {
    navigator.clipboard.writeText(str);
    setAlert({ title: alertTitle, message: alertMessage });
  };

  const closeAlert = () => {
    setAlert(null);
  };

  const javaSteps = [
    {
      text: [
        { content: "Open your Minecraft client on ", isBold: false },
        { content: "1.19.4", isBold: true },
        { content: ", and click on 'Multiplayer'.", isBold: false }
      ],
      image: "/steps/java_step1.gif",
      imageAlt: "Java Edition Step 1"
    },
    {
      text: "Click 'Add Server'.",
      image: "/steps/java_step2.gif",
      imageAlt: "Java Edition Step 2"
    },
    {
      text: "In the 'Server Address' field, enter ",
      copyText: 'RedoxForge.com',
      alertTitle: 'IP Copied!',
      alertMessage: 'Now go join the server!',
      image: "/steps/java_step3.gif",
      imageAlt: "Java Edition Step 3"
    },
    {
      text: "The server should now appear in your server list. Click on it, then click 'Join Server'.",
      image: "/steps/java_step4.gif",
      imageAlt: "Java Edition Step 4"
    }
  ];

  const bedrockSteps = [
    {
      text: "Open your Minecraft client, and click on 'Play', then 'Servers'.",
      image: "/steps/bedrock_step1.gif",
      imageAlt: "Bedrock Edition Step 1"
    },
    {
      text: "Scroll down and click 'Add Server'.",
      image: "/steps/bedrock_step2.gif",
      imageAlt: "Bedrock Edition Step 2"
    },
    {
      text: "In the 'Server Address' field, enter ",
      copyText: 'bedrock.RedoxForge.com',
      alertTitle: 'IP Copied!',
      alertMessage: 'Now go join the server!',
      image: "/steps/bedrock_step3.gif",
      imageAlt: "Bedrock Edition Step 3",
      extra: {
        text: " In 'Port', ",
        copyText: '19132',
        alertTitle: 'Port Copied!',
        alertMessage: 'Now go join the server!',
      }
    },
    {
      text: "The server should now appear in your server list. Click on it, then click 'Join Server'.",
      image: "/steps/bedrock_step4.gif",
      imageAlt: "Bedrock Edition Step 4"
    }
  ];


  return (
    <>
      {alert &&
        <CustomAlert
          title={alert.title}
          message={alert.message}
          show={true}
          onClose={closeAlert}
        />}

      <GoBackButton />
      <main className="overflow-x-hidden relative min-h-screen container mx-auto flex flex-col items-center justify-center text-text-color dark:text-dark-text-color mb-8">
        <h1 className="p-4 text-3xl text-center font-bold my-4">How to Join the RedoxForge Minecraft Server</h1>
        <div className="mx-2 flex w-full text-lg border-b-2 border-theme-color">
          <button onClick={() => setActiveTab('java')} className={`grow py-2 ${activeTab === 'java' ? 'text-theme-color bg-secondary dark:bg-dark-secondary' : 'text-gray-500 hover:bg-secondary hover:dark:bg-dark-secondary opacity-50'}`}>Java Edition</button>
          <button onClick={() => setActiveTab('bedrock')} className={`grow py-2 ${activeTab === 'bedrock' ? 'text-theme-color bg-secondary dark:bg-dark-secondary' : 'text-gray-500 hover:bg-secondary hover:dark:bg-dark-secondary opacity-50'}`}>Bedrock Edition</button>
        </div>
        {activeTab === 'java' && <HowToJoinTab title="Java Edition" steps={javaSteps} copyToClipboard={copyToClipboard} />}
        {activeTab === 'bedrock' && <HowToJoinTab title="Bedrock Edition" steps={bedrockSteps} copyToClipboard={copyToClipboard} />}
      </main>
      <Footer />
    </>
  )
}
