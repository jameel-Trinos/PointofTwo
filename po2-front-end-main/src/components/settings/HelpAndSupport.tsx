import FAQS_DATA from "@/data/faq";
import { Fragment, useState, useEffect } from "react";
import { MdLocalPhone, MdOutlineEmail } from "react-icons/md";
import Accordion from "../common/Accordion";

const HelpAndSupport = () => {
  const [accordionOpen, setAccordionOpen] = useState<number>(-1);
  const [subAccordionOpen, setSubAccordionOpen] = useState<[number, number] | [-1, -1]>([-1, -1]);

  // Reset sub-accordion when main accordion closes
  useEffect(() => {
    if (accordionOpen === -1) {
      setSubAccordionOpen([-1, -1]);
    }
  }, [accordionOpen]);

  return (
    <div className="flex flex-col w-full md:mt-0 px-4 sm:px-0 flex-grow overflow-y-auto">
      <span className="mt-4 sm:mt-14 lg:mt-1 text-[#373A45] afacad-subheading1 font-[500] text-[18px]">
        Help & support
      </span>
      <div className="w-full h-[1px] bg-[#E5E6EA] mt-3 mb-4 md:mt-3 md:mb-4 lg:my-8" />
      <div className="flex flex-col gap-y-2 w-full">
        <span className="font-[500] text-[#373A45] dm-subheading2 text-[16px]">
          FAQs
        </span>
        <div className="flex flex-col bg-[#F6F8FB] rounded-[12px] p-4 sm:p-3 h-full">
          {FAQS_DATA.map((faq, ind) => (
            <Fragment key={"faqs-" + ind}>
              <Accordion
                open={accordionOpen === ind}
                SetOpen={() =>
                  setAccordionOpen((prev) => (prev === ind ? -1 : ind))
                }
                title={faq.title}
                className="w-full bg-transparent border-none"
                titleClassName="text-[#373A45] font-[500] text-[16px] sm:text-[18px]"
                contentClassName="px-0"
              >
                <div className="flex flex-col gap-y-1">
                  {faq.sub_sections.map((item, index) => (
                    <Accordion
                      key={`sub-items-faqs-${ind}-${index}`}
                      open={subAccordionOpen[0] === ind && subAccordionOpen[1] === index}
                      SetOpen={() =>
                        setSubAccordionOpen((prev) => {
                          const newState: [number, number] | [-1, -1] = prev[0] === ind && prev[1] === index ? [-1, -1] : [ind, index];
                          return newState;
                        })
                      }
                      title={item.question}
                      className="w-full bg-[#F9FAFB]  border border-[#E5E6EA] rounded-[8px] mx-2 mb-2"
                      titleClassName="text-[#373A45] font-[500] text-[14px] sm:text-[16px]"
                      contentClassName="border-t border-[#E5E6EA] bg-white rounded-b-[8px]"
                    >
                      <div className="bg-[#F9FAFB]  p-4 text-black/70 text-[14px] leading-relaxed whitespace-pre-wrap">
                        {item.answer}
                      </div>
                    </Accordion>
                  ))}
                </div>
              </Accordion>
              {ind < FAQS_DATA.length - 1 && (
                <div className="w-full h-[1px] bg-[#E5E6EA] my-2" />
              )}
            </Fragment>
          ))}
        </div>
        <div className="flex flex-col gap-y-2 w-full mt-2">
          <span className="font-[500] mt-4 text-[#373A45] text-[16px] dm-subheading2">
            Have more questions? Contact us.
          </span>

          {/* Mobile: Vertical Stack */}
          <div className="flex flex-col sm:hidden gap-y-4 p-4 bg-[#F6F8FB] rounded-[12px]">
            <div className="flex flex-row items-center gap-x-3">
              <MdLocalPhone size={22} className="text-[#8C8E94] shrink-0" />
              <span className="font-[500] text-[#373A45] text-[14px]">
                (555) 555-1234
              </span>
            </div>
            <div className="flex flex-row items-center gap-x-3">
              <MdOutlineEmail size={22} className="text-[#8C8E94] shrink-0" />
              <span className="font-[500] text-[#373A45] text-[14px] break-all">
                support@poweroftwo.com
              </span>
            </div>
          </div>

          {/* Tablet/Desktop: Horizontal Layout */}
          <div className="hidden sm:flex flex-row py-6 items-center gap-x-10 px-5 bg-[#F6F8FB] h-auto p-3 rounded-[12px]">
            <div className="flex flex-row items-center gap-x-3 flex-1">
              <MdLocalPhone size={22} className="text-[#8C8E94]" />
              <span className="font-[500] text-[#373A45] text-[14px]">
                (555) 555-1234
              </span>
            </div>
            <div className="flex flex-row items-center gap-x-3 flex-1">
              <MdOutlineEmail size={22} className="text-[#8C8E94]" />
              <span className="font-[500] text-[#373A45] text-[14px]">
                support@poweroftwo.com
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HelpAndSupport;