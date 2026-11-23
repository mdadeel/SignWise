// Static links, checklists and questions. We link out to official sources
// instead of pretending the MVP can verify them. Owner: Shreya — open every URL before demos.

import type { ChecklistItem, DocType } from "./types";

export const DISCLAIMER_BN =
  "SignWise আইনি পরামর্শ দেয় না। এটি শুধু ঝুঁকির সংকেত ও প্রশ্ন তৈরি করে। চূড়ান্ত যাচাই সবসময় সরকারি উৎসে করুন।";

const JOB_OFFER_CHECKLIST: ChecklistItem[] = [
  {
    title_bn: "এজেন্সির লাইসেন্স যাচাই করুন",
    desc_bn: "BMET-এর RAIMS তালিকায় লাইসেন্স নম্বর (RL-...) বা এজেন্সির নাম লিখে সার্চ করুন। Status ‘Active’ এবং মেয়াদ ভবিষ্যতে আছে কি না দেখুন।",
    url: "https://raims.oep.gov.bd/agencies",
    url_label: "RAIMS এজেন্সি তালিকা খুলুন"
  },
  {
    title_bn: "BMET ওয়েবসাইট দেখুন",
    desc_bn: "সরকারি নিয়োগ নিয়ম, নির্ধারিত ফি এবং সতর্কতা-নোটিশ BMET-এর সাইটে পাওয়া যায়।",
    url: "https://bmet.gov.bd",
    url_label: "bmet.gov.bd খুলুন"
  },
  {
    title_bn: "সরকারি খাতে বৈধ চাকরি",
    desc_bn: "BOESL-এর মাধ্যমে সরকারি ব্যবস্থাপনায় বিদেশে যাওয়ার সুযোগ দেখুন — কোনো দালাল ছাড়াই।",
    url: "https://boesl.gov.bd",
    url_label: "boesl.gov.bd খুলুন"
  },
  {
    title_bn: "হেল্পলাইন ১৬২৫৪-এ ফোন করুন",
    desc_bn: "প্রবাসী সেবা হেল্পলাইনে এজেন্সি যাচাই ও অভিযোগ করা যায়। এজেন্সি নাম ও RL নম্বর হাতে নিয়ে কল করুন।"
  },
  {
    title_bn: "চাকরিদাতার নাম-ঠিকানা মিলিয়ে দেখুন",
    desc_bn: "কোম্পানির নাম ও দেশ গুগল/লিঙ্কডইনে খুঁজে দেখুন — অফিসিয়াল ওয়েবসাইট ও ঠিকানা আছে কি না মিলান।"
  }
];

const RENTAL_CHECKLIST: ChecklistItem[] = [
  {
    title_bn: "মালিকানার প্রমাণ দেখুন",
    desc_bn: "বাসার মালিক আসলে কে — পর্চা/হোল্ডিং ট্যাক্স রশিদ বা ইউটিলিটি বিলের নাম মিলিয়ে দেখুন। ‘ম্যানেজার’ পরিচয় দিলে মালিকের লিখিত অনুমতি চান।"
  },
  {
    title_bn: "লিখিত ও রেজিস্ট্রি করা চুক্তি",
    desc_bn: "সব শর্ত লিখিত করুন এবং সাব-রেজিস্ট্রি অফিসে নিবন্ধন করান — বিরোধ হলে এটিই আপনার একমাত্র প্রমাণ।"
  },
  {
    title_bn: "অগ্রিম/সিকিউরিটি ফেরতের শর্ত লিখুন",
    desc_bn: "কত টাকা অগ্রিম, কোন শর্তে কাটা যাবে, বাসা ছাড়ার কত দিনের মধ্যে ফেরত — সব চুক্তিতে লেখা থাকুক।"
  },
  {
    title_bn: "হ্যান্ডওভারে মিটার রিডিং ও ছবি",
    desc_bn: "গ্যাস/বিদ্যুৎ/পানির মিটার রিডিং ছবি তুলে রাখুন, ঘরের পুরোনো ক্ষতস্থানের ছবি নিন — ডিপোজিট কাটার ভুয়া দাবি ঠেকাবে।"
  },
  {
    title_bn: "বিরোধ হলে কোথায় যাবেন",
    desc_bn: "স্থানীয় ইউনিয়ন/সিটি কর্পোরেশন অফিস, থানা, বা আইনি সহায়তা: ন্যাশনাল হেল্পলাইন ৯৯৯ (জরুরি) / আইনি সহায়তা কেন্দ্রের নম্বর আগেই খুঁজে রাখুন।"
  }
];

/** Returns the official checklist for this document type. */
export function getChecklist(docType: DocType): ChecklistItem[] {
  return docType === "rental" ? RENTAL_CHECKLIST : JOB_OFFER_CHECKLIST;
}

const JOB_OFFER_QUESTIONS = [
  "লিখিত চুক্তিপত্রের কপি দিন। চুক্তি না দেখা পর্যন্ত আমি কোনো টাকা দেব না।",
  "আপনার এজেন্সির BMET লাইসেন্স নম্বর (RL-) কী? আমি RAIMS তালিকায় মিলিয়ে দেখব।",
  "চাকরিদাতা কোম্পানির পুরো নাম ও ঠিকানা লিখিতভাবে দিন।",
  "প্রতিটি পেমেন্টের রসিদ চাই। ব্যক্তিগত বিকাশ/নগদ নম্বরে টাকা দেব না।",
  "ভিসার ধরন কী? ভিজিট ভিসায় কাজ করতে যাব না।",
  "টিকিট, ভিসা, মেডিকেল খরচ কে বহন করবে — লিখে দিন।"
];

const RENTAL_QUESTIONS = [
  "মালিকানার প্রমাণ (পর্চা/হোল্ডিং ট্যাক্স রশিদ) দেখান।",
  "অগ্রিম ও সিকিউরিটি ডিপোজিট কত, এবং কোন শর্তে ফেরত — চুক্তিতে লিখুন।",
  "নোটিশ পিরিয়ড কত দিন? স্বয়ংক্রিয় নবায়ন শর্ত স্পষ্ট করুন।",
  "চুক্তি সই করে রেজিস্ট্রি করি — খরচ ভাগ করা যায়?",
  "আজ হ্যান্ডওভারের মিটার রিডিং ও ঘরের ছবি রাখি।"
];

/** Returns the questions the reader can send as-is. */
export function getQuestions(docType: DocType): string[] {
  return docType === "rental" ? RENTAL_QUESTIONS : JOB_OFFER_QUESTIONS;
}
