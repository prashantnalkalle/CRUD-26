const cl = console.log;
const cardcontainer = document.getElementById('cardcontainer')
const inputform = document.getElementById('inputform')
const title = document.getElementById('title')
const body = document.getElementById('body')
const userId = document.getElementById('userId')
const addpost = document.getElementById('addpost')
const updatepost = document.getElementById('updatepost')
const spinner = document.getElementById('spinner')

let postArr =[]

let Base_url =`https://crud-b-21-default-rtdb.asia-southeast1.firebasedatabase.app`

function snackbar(msg,icon){
    swal.fire({
        title : msg,
        icon : icon,
        timer : 3000
    })
}

function tooltip(){
    $(function () {
     $('[data-toggle="tooltip"]').tooltip()
    })
}

function makeApicall(method,url,body=null){
    return new Promise((resolve,reject)=>{
        let xhr = new XMLHttpRequest()
        xhr.open(method,url)
        xhr.send(body?JSON.stringify(body):null)
        xhr.onload = function (){
            if(xhr.status >= 200 && xhr.status <= 299){
                let res = JSON.parse(xhr.response)
                resolve(res)

            }else{
                let err = xhr.response
                reject(err)
            }
        }
    })
}

function fetchposts(){
    spinner.classList.remove('d-none')

    let Post_url =`${Base_url}/posts.json`

    makeApicall('GET',Post_url,null)
        .then((res) =>{
            postArr = Object.values(res)
            createCards(postArr.reverse())
            tooltip()
        })
        .catch((err)=>{
            snackbar('Something went Wrong','error')
        })
        .finally(()=>{
            spinner.classList.add('d-none')
        })
}
fetchposts()
function createCards(arr){
    let result =``
    arr.forEach(ele =>{
        result += `<div class="col-md-3 my-4" id='${ele.id}'>
					<div class="card h-100" >
						<div class="card-header font-weight-bold" data-toggle="tooltip" data-placement="top" title="${ele.title}">
							<h2>${ele.title}</h2>
						</div>
						<div class="card-body">
							<p class='font-weight-bold font-italic'>${ele.body}</p>
						</div>
						<div class="card-footer d-flex justify-content-between">
							<button class="btn btn-primary btn-sm " onclick="OnEdit('${ele.id}')">Edit</button>
							<button class="btn btn-danger btn-sm " onclick="Onremove('${ele.id}')">Remove</button>

						</div>
					</div>
				</div>`
    })
    cardcontainer.innerHTML = result


}
function onsubmithandl(ele){
    spinner.classList.remove('d-none')

    ele.preventDefault()
    let newPost ={
        title : title.value,
        body : body.value,
        userId : userId.value
    }

    let postUrl =`${Base_url}/posts.json`

    makeApicall('POST',postUrl,newPost)
        .then((res)=>{
            newPost.id = res.name
            createNewCard(newPost)
            inputform.reset()
            tooltip()
        })
        .catch((err)=>{
            snackbar(err,'error')
        })
        .finally(()=>{
            spinner.classList.add('d-none')
        })
}

function createNewCard(obj){
    let div = document.createElement('div')
    div.className = `col-md-3 my-4`
    div.id = obj.id

    div.innerHTML =`<div class="card h-100" >
						<div class="card-header font-weight-bold" data-toggle="tooltip" data-placement="top" title="${obj.title}">
							<h2>${obj.title}</h2>
						</div>
						<div class="card-body">
							<p class='font-weight-bold font-italic'>${obj.body}</p>
						</div>
						<div class="card-footer d-flex justify-content-between">
							<button class="btn btn-primary btn-sm " onclick="OnEdit('${obj.id}')">Edit</button>
							<button class="btn btn-danger btn-sm " onclick="Onremove('${obj.id}')">Remove</button>

						</div>
					</div>`

    cardcontainer.prepend(div)
    snackbar(`The New Post With Id ${obj.id} Is Added Successfully!!!`,'success')

}

function OnEdit(id){
    spinner.classList.remove('d-none')

    let editId = id
    localStorage.setItem('editId',editId)
    let editUrl  =`${Base_url}/posts/${editId}.json`

    makeApicall('GET',editUrl,null)
        .then((res)=>{
            patchdata(res)
        })
        .catch((err)=>{
            snackbar(err,'error')
        })
        .finally(()=>{
            spinner.classList.add('d-none')

        })


}

function patchdata(obj){
    title.value = obj.title
    body.value = obj.body
    userId.value = obj.userId

    addpost.classList.add('d-none')
    updatepost.classList.remove('d-none')

    inputform.scrollIntoView({
        behavior :'smooth',
        block : 'start'
    })

}
function onupdatehandl(){
    spinner.classList.remove('d-none')

    let updateId = localStorage.getItem('editId')

    let updateURl = `${Base_url}/posts/${updateId}.json`

    let updateObj ={
        title : title.value,
        body : body.value,
        userId : userId.value,
        id : updateId
    }

    makeApicall('PUT',updateURl,updateObj)
        .then((res)=>{
            updateOnUI(res)
            inputform.reset()
            tooltip()
        })
        .catch((err)=>{
            snackbar(err,'error')
        })
        .finally(()=>{
            spinner.classList.add('d-none')
        })
}

function updateOnUI(obj){
    let updateId = localStorage.getItem('editId')

    let div = document.getElementById(updateId)

    div.innerHTML =`<div class="card h-100" >
						<div class="card-header font-weight-bold" data-toggle="tooltip" data-placement="top" title="${obj.title}">
							<h2>${obj.title}</h2>
						</div>
						<div class="card-body">
							<p class='font-weight-bold font-italic'>${obj.body}</p>
						</div>
						<div class="card-footer d-flex justify-content-between">
							<button class="btn btn-primary btn-sm " onclick="OnEdit('${obj.id}')">Edit</button>
							<button class="btn btn-danger btn-sm " onclick="Onremove('${obj.id}')">Remove</button>

						</div>
					</div>`

    addpost.classList.remove('d-none')
    updatepost.classList.add('d-none')
    snackbar(`The Post With Id ${updateId} Is Updated Successfully!!`,'success')

    div.scrollIntoView({
        behavior : 'smooth',
        block : 'center'
    })

    div.classList.add('highlight')

    setTimeout(() => {
        div.classList.remove('highlight')
    }, 4000);

}

function Onremove(id){
    let removeID = id

    Swal.fire({
    title: "Are you sure?",
    text: "You won't be able to revert this!",
    icon: "warning",
    showCancelButton: true,
    confirmButtonColor: "#3085d6",
    cancelButtonColor: "#d33",
    confirmButtonText: "Yes, delete it!"
    }).then((result) => {
        spinner.classList.remove('d-none')

        if (result.isConfirmed) {
            let remvoeURl = `${Base_url}/posts/${removeID}.json`

            makeApicall('DELETE',remvoeURl,null)
                .then((res)=>{
                    removeOnUI(removeID)
                })
                .catch((err)=>{
                    snackbar(err,'error')
                })
                .finally(()=>{
                    spinner.classList.add('d-none')
                })
        }
    });

}

function removeOnUI(id){
    document.getElementById(id).remove()
    snackbar(`The Post With Id ${id} Is Removed!!!`,'success')
}



inputform.addEventListener('submit',onsubmithandl)
updatepost.addEventListener('click',onupdatehandl)