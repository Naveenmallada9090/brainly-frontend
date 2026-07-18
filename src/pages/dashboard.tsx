import { useEffect, useState } from "react"
import { Button } from "../components/Button"
import { Card } from "../components/Card"
import { CreateContentModal } from "../components/CreateContentModal"
import { PlusIcon } from "../icons/PlusIcon"
import { ShareIcon } from "../icons/ShareIcon"
import { Sidebar } from "../components/Sidebar"
import { useContent } from "../hooks/useContent"
import { BACKEND_URL } from "../config"
import axios from "axios"

export function Dashboard() {
  const [modalOpen, setModalOpen] = useState(false);
  const {contents, refresh, deleteContent} = useContent();

  useEffect(() => {
    refresh();
  }, [modalOpen])

  return <div>
    <Sidebar />
    <div className="p-4 ml-72 min-h-screen bg-gray-100 border-2">
<CreateContentModal open={modalOpen} onClose={() => {
         setModalOpen(false);
       }} />
       <div className="mb-6">
         <div className="flex flex-col md:flex-row md:items-center md:justify-between">
           <div className="mb-4 md:mb-0">
             <h1 className="text-4xl font-bold text-gray-800">All Notes</h1>
             <p className="mt-2 text-lg text-gray-600">Manage and organize all your saved content.</p>
           </div>
           <div className="flex gap-4">
             <Button onClick={() => {
               setModalOpen(true)
             }} variant="primary" text="Add content" startIcon={<PlusIcon />}></Button>
             <Button onClick={async () => {
                 const response = await axios.post(`${BACKEND_URL}/api/v1/brain/share`, {
                     share: true
                 }, {
                     headers: {
                         "Authorization": localStorage.getItem("token")
                     }
                 });
                 const shareUrl = `http://localhost:5173/share/${response.data.hash}`;
                 alert(shareUrl);
             }} variant="secondary" text="Share brain" startIcon={<ShareIcon />}></Button>
           </div>
         </div>
       </div>

       <div className="flex gap-4 flex-wrap">
         {contents.map(({_id, type, link, title}) => <Card 
             key={_id}
             id={_id}
             type={type}
             link={link}
             title={title}
             onDelete={deleteContent}
         />)}
       </div>
    </div>
  </div>
}