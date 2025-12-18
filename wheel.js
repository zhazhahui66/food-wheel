class FoodWheel {
    constructor() {
        this.foods = [];
        this.colors = [];
        this.selectedColor = '#FF6B6B';
        this.isSpinning = false;
        this.currentRotation = 0;

        this.canvas = document.getElementById('wheelCanvas');
        this.ctx = this.canvas.getContext('2d');
        this.foodInput = document.getElementById('foodInput');
        this.addBtn = document.getElementById('addBtn');
        this.spinBtn = document.getElementById('spinBtn');
        this.resultDiv = document.getElementById('result');
        this.foodList = document.getElementById('foodList');
        this.foodCount = document.getElementById('foodCount');

        this.setupCanvas();
        this.setupEventListeners();
        this.loadFromLocalStorage();
        this.drawWheel();
    }

    setupCanvas() {
        const rect = this.canvas.parentElement.getBoundingClientRect();
        this.canvas.width = rect.width;
        this.canvas.height = rect.height;
    }

    setupEventListeners() {
        this.addBtn.addEventListener('click', () => this.addFood());
        this.spinBtn.addEventListener('click', () => this.spin());
        this.foodInput.addEventListener('keypress', (e) => {
            if (e.key === 'Enter') this.addFood();
        });

        // 颜色选择
        document.querySelectorAll('.color-option').forEach(option => {
            option.addEventListener('click', (e) => {
                document.querySelectorAll('.color-option').forEach(o => o.classList.remove('selected'));
                e.target.classList.add('selected');
                this.selectedColor = e.target.dataset.color;
            });
        });
    }

    addFood() {
        const food = this.foodInput.value.trim();
        if (!food) {
            alert('请输入食物名称');
            return;
        }

        if (this.foods.length >= 50) {
            alert('最多只能添加50种食物');
            return;
        }

        this.foods.push({
            name: food,
            color: this.selectedColor
        });

        this.foodInput.value = '';
        this.updateDisplay();
        this.saveToLocalStorage();
        this.drawWheel();
    }

    removeFood(index) {
        this.foods.splice(index, 1);
        this.updateDisplay();
        this.saveToLocalStorage();
        this.drawWheel();
    }

    updateDisplay() {
        // 更新食物列表
        if (this.foods.length === 0) {
            this.foodList.innerHTML = '<div class="empty-state">还没有添加食物，快来添加吧！</div>';
            this.foodCount.textContent = '';
        } else {
            this.foodList.innerHTML = this.foods.map((food, index) => `
                <div class="food-item">
                    <div style="display: flex; align-items: center; gap: 10px;">
                        <div style="width: 20px; height: 20px; background: ${food.color}; border-radius: 4px;"></div>
                        <span>${food.name}</span>
                    </div>
                    <button onclick="wheel.removeFood(${index})">删除</button>
                </div>
            `).join('');
            this.foodCount.textContent = `共 ${this.foods.length} 种食物`;
        }
    }

    drawWheel() {
        if (this.foods.length === 0) {
            this.ctx.fillStyle = '#f0f0f0';
            this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
            this.ctx.fillStyle = '#999';
            this.ctx.font = '20px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            this.ctx.fillText('添加食物后转盘会出现', this.canvas.width / 2, this.canvas.height / 2);
            return;
        }

        const centerX = this.canvas.width / 2;
        const centerY = this.canvas.height / 2;
        const radius = Math.min(centerX, centerY) - 10;

        this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

        const sliceAngle = (Math.PI * 2) / this.foods.length;

        // 绘制扇形
        this.foods.forEach((food, index) => {
            const startAngle = sliceAngle * index + this.currentRotation;
            const endAngle = startAngle + sliceAngle;

            // 绘制扇形
            this.ctx.beginPath();
            this.ctx.moveTo(centerX, centerY);
            this.ctx.arc(centerX, centerY, radius, startAngle, endAngle);
            this.ctx.closePath();
            this.ctx.fillStyle = food.color;
            this.ctx.fill();

            // 绘制边框
            this.ctx.strokeStyle = '#fff';
            this.ctx.lineWidth = 3;
            this.ctx.stroke();

            // 绘制文字
            const textAngle = startAngle + sliceAngle / 2;
            const textX = centerX + Math.cos(textAngle) * (radius * 0.65);
            const textY = centerY + Math.sin(textAngle) * (radius * 0.65);

            this.ctx.save();
            this.ctx.translate(textX, textY);
            this.ctx.rotate(textAngle + Math.PI / 2);
            this.ctx.fillStyle = '#fff';
            this.ctx.font = 'bold 14px Arial';
            this.ctx.textAlign = 'center';
            this.ctx.textBaseline = 'middle';
            
            // 处理长文字
            const text = food.name;
            if (text.length > 6) {
                this.ctx.font = 'bold 12px Arial';
            }
            this.ctx.fillText(text, 0, 0);
            this.ctx.restore();
        });

        // 绘制中心圆
        this.ctx.beginPath();
        this.ctx.arc(centerX, centerY, 30, 0, Math.PI * 2);
        this.ctx.fillStyle = '#fff';
        this.ctx.fill();
        this.ctx.strokeStyle = '#667eea';
        this.ctx.lineWidth = 3;
        this.ctx.stroke();

        this.ctx.fillStyle = '#667eea';
        this.ctx.font = 'bold 20px Arial';
        this.ctx.textAlign = 'center';
        this.ctx.textBaseline = 'middle';
        this.ctx.fillText('转', centerX, centerY);
    }

    spin() {
        if (this.isSpinning || this.foods.length === 0) return;

        this.isSpinning = true;
        this.spinBtn.disabled = true;
        this.resultDiv.textContent = '';

        // 随机旋转圈数和角度
        const spins = 5 + Math.random() * 5; // 5-10圈
        const randomAngle = Math.random() * Math.PI * 2;
        const totalRotation = spins * Math.PI * 2 + randomAngle;

        const duration = 3000; // 3秒
        const startTime = Date.now();
        const startRotation = this.currentRotation;

        const animate = () => {
            const elapsed = Date.now() - startTime;
            const progress = Math.min(elapsed / duration, 1);

            // 缓动函数（先快后慢）
            const easeProgress = 1 - Math.pow(1 - progress, 3);

            this.currentRotation = startRotation + totalRotation * easeProgress;
            this.drawWheel();

            if (progress < 1) {
                requestAnimationFrame(animate);
            } else {
                this.onSpinEnd();
            }
        };

        animate();
    }

    onSpinEnd() {
        this.isSpinning = false;
        this.spinBtn.disabled = false;

        // 计算结果
        const sliceAngle = (Math.PI * 2) / this.foods.length;
        const normalizedRotation = ((this.currentRotation % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2);
        
        // 指针在顶部，所以我们需要找到指向顶部的扇形
        const pointerAngle = Math.PI * 1.5; // 顶部是 -π/2，转换为 3π/2
        const adjustedAngle = (pointerAngle - normalizedRotation + Math.PI * 2) % (Math.PI * 2);
        const resultIndex = Math.floor(adjustedAngle / sliceAngle) % this.foods.length;

        const result = this.foods[resultIndex];
        this.resultDiv.innerHTML = `<span style="font-size: 28px;">🎉</span><br>今天吃：<span style="color: ${result.color};">${result.name}</span>`;
    }

    saveToLocalStorage() {
        localStorage.setItem('wheelFoods', JSON.stringify(this.foods));
    }

    loadFromLocalStorage() {
        const saved = localStorage.getItem('wheelFoods');
        if (saved) {
            this.foods = JSON.parse(saved);
            this.updateDisplay();
            this.drawWheel();
        }
    }
}

// 初始化
const wheel = new FoodWheel();
